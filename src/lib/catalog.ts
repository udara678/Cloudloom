import { prisma } from "@/lib/db";

export interface CatalogProduct {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  fabricSpec: string;
  gsmWeight: number | null;
  fitType: string;
  careInstructions: string;
  modelInfo: string | null;
  sizeGuideKey: string;
  priceUsdCents: number;
  compareAtUsdCents: number | null;
  priceLkr: number;
  compareAtLkr: number | null;
  badge: string | null;
  isFeatured: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  images: {
    id: string;
    url: string;
    alt: string;
    colorName: string | null;
    position: number;
    isHoverImage: boolean;
  }[];
  variants: {
    id: string;
    sku: string;
    colorName: string;
    colorHex: string;
    size: string;
    stock: number;
    lowStockThreshold: number;
  }[];
  reviewSummary: {
    count: number;
    average: number;
  };
}

export interface LookbookWithHotspots {
  id: string;
  title: string;
  slug: string;
  season: string;
  subtitle: string;
  imageUrl: string;
  hotspots: {
    id: string;
    xPercent: number;
    yPercent: number;
    label: string;
    product: CatalogProduct;
  }[];
}

const productInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { position: "asc" as const } },
  variants: { orderBy: { sku: "asc" as const } },
  reviews: { select: { rating: true } },
};

type RawProduct = Awaited<
  ReturnType<
    typeof prisma.product.findMany<{ include: typeof productInclude }>
  >
>[number];

const SIZE_ORDER: Record<string, number> = {
  XS: 1,
  S: 2,
  M: 3,
  L: 4,
  XL: 5,
  XXL: 6,
  ONE_SIZE: 7,
};

function sortVariantsBySize<T extends { colorName: string; size: string }>(
  variants: T[]
): T[] {
  return [...variants].sort((a, b) => {
    const orderA = SIZE_ORDER[a.size.toUpperCase()] ?? 99;
    const orderB = SIZE_ORDER[b.size.toUpperCase()] ?? 99;
    if (orderA !== orderB) return orderA - orderB;
    return a.colorName.localeCompare(b.colorName);
  });
}

function mapProduct(p: RawProduct): CatalogProduct {
  const count = p.reviews.length;
  const average =
    count > 0
      ? Number(
          (p.reviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1)
        )
      : 5.0;

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    subtitle: p.subtitle,
    description: p.description,
    fabricSpec: p.fabricSpec,
    gsmWeight: p.gsmWeight,
    fitType: p.fitType,
    careInstructions: p.careInstructions,
    modelInfo: p.modelInfo,
    sizeGuideKey: p.sizeGuideKey,
    priceUsdCents: p.priceUsdCents,
    compareAtUsdCents: p.compareAtUsdCents,
    priceLkr: p.priceLkr,
    compareAtLkr: p.compareAtLkr,
    badge: p.badge,
    isFeatured: p.isFeatured,
    category: p.category,
    images: p.images,
    variants: sortVariantsBySize(p.variants),
    reviewSummary: { count, average },
  };
}

export async function getCategories() {
  return prisma.category.findMany({
    orderBy: { displayOrder: "asc" },
    include: {
      _count: { select: { products: { where: { isPublished: true } } } },
    },
  });
}

export async function getCatalogProducts(filters?: {
  categorySlug?: string;
  badge?: string;
  featuredOnly?: boolean;
  search?: string;
}): Promise<CatalogProduct[]> {
  const whereClause: NonNullable<
    Parameters<typeof prisma.product.findMany>[0]
  >["where"] = {
    isPublished: true,
  };

  if (filters?.categorySlug) {
    if (filters.categorySlug === "new-drop") {
      whereClause.badge = "NEW_DROP";
    } else if (filters.categorySlug === "best-sellers") {
      whereClause.badge = "BEST_SELLER";
    } else if (filters.categorySlug === "archive-sale") {
      whereClause.OR = [
        { badge: "SALE" },
        { compareAtUsdCents: { not: null } },
      ];
    } else if (filters.categorySlug !== "all") {
      whereClause.category = { slug: filters.categorySlug };
    }
  }

  if (filters?.badge) {
    whereClause.badge = filters.badge;
  }

  if (filters?.featuredOnly) {
    whereClause.isFeatured = true;
  }

  if (filters?.search?.trim()) {
    const q = filters.search.trim();
    whereClause.OR = [
      { name: { contains: q } },
      { subtitle: { contains: q } },
      { description: { contains: q } },
      { fabricSpec: { contains: q } },
    ];
  }

  const rows = await prisma.product.findMany({
    where: whereClause,
    include: productInclude,
    orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
  });

  return rows.map(mapProduct);
}

export async function getCartUpsellProducts(): Promise<CatalogProduct[]> {
  const rows = await prisma.product.findMany({
    where: { isPublished: true },
    include: productInclude,
    orderBy: { priceUsdCents: "asc" },
    take: 4,
  });
  return rows.map(mapProduct);
}

export interface ProductReviewDTO {
  id: string;
  authorName: string;
  rating: number;
  fitFeedback: "RUNS_SMALL" | "TRUE_TO_SIZE" | "RUNS_LARGE";
  title: string;
  body: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface ProductDetailDTO extends CatalogProduct {
  reviews: ProductReviewDTO[];
}

export async function getProductBySlug(
  slug: string
): Promise<ProductDetailDTO | null> {
  const row = await prisma.product.findUnique({
    where: { slug, isPublished: true },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: { position: "asc" } },
      variants: { orderBy: { sku: "asc" } },
      reviews: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!row) return null;

  const base = mapProduct(row);
  return {
    ...base,
    reviews: row.reviews.map((r) => ({
      id: r.id,
      authorName: r.authorName,
      rating: r.rating,
      fitFeedback:
        r.fitFeedback === "RUNS_SMALL" || r.fitFeedback === "RUNS_LARGE"
          ? r.fitFeedback
          : "TRUE_TO_SIZE",
      title: r.title,
      body: r.body,
      verifiedPurchase: r.verifiedPurchase,
      createdAt: r.createdAt.toISOString(),
    })),
  };
}

export async function getRelatedProducts(
  currentProductId: string,
  currentCategoryId: string
): Promise<CatalogProduct[]> {
  const rows = await prisma.product.findMany({
    where: {
      isPublished: true,
      id: { not: currentProductId },
    },
    include: productInclude,
    orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
  });

  // Prioritize complementary categories ("Complete the Look") first, then same category
  const complementary = rows.filter((r) => r.categoryId !== currentCategoryId);
  const sameCategory = rows.filter((r) => r.categoryId === currentCategoryId);

  return [...complementary, ...sameCategory].slice(0, 4).map(mapProduct);
}

export async function getFeaturedLookbooks(): Promise<LookbookWithHotspots[]> {
  const lookbooks = await prisma.lookbook.findMany({
    where: { isFeatured: true },
    include: {
      hotspots: {
        include: {
          product: { include: productInclude },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return lookbooks.map((lb) => ({
    id: lb.id,
    title: lb.title,
    slug: lb.slug,
    season: lb.season,
    subtitle: lb.subtitle,
    imageUrl: lb.imageUrl,
    hotspots: lb.hotspots.map((h) => ({
      id: h.id,
      xPercent: h.xPercent,
      yPercent: h.yPercent,
      label: h.label,
      product: mapProduct(h.product),
    })),
  }));
}
