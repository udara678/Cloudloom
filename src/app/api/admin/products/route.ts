import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

const createProductSchema = z.object({
  name: z.string().trim().min(3).max(100),
  subtitle: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(1500),
  fabricSpec: z.string().trim().min(3).max(180),
  gsmWeight: z.number().int().min(100).max(800).nullable().optional(),
  fitType: z.enum(["BOXY", "OVERSIZED", "RELAXED", "TAILORED"]).default("BOXY"),
  categoryId: z.string().min(1),
  priceUsdDollars: z.number().positive(),
  priceLkr: z.number().int().positive(),
  badge: z
    .enum(["NEW_DROP", "BEST_SELLER", "LIMITED", "SALE"])
    .nullable()
    .optional(),
  colorName: z.string().trim().min(2).max(40).default("Obsidian Black"),
  colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#141414"),
  imageUrl: z.string().trim().min(1),
  initialStockPerSize: z.number().int().min(0).max(500).default(12),
});

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid product fields." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const baseSlug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const existingSlug = await prisma.product.findUnique({
      where: { slug: baseSlug },
      select: { id: true },
    });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
    const skuPrefix = `CL-${slug.slice(0, 4).toUpperCase()}-${Date.now().toString().slice(-3)}`;

    const created = await prisma.product.create({
      data: {
        name: data.name,
        slug,
        subtitle: data.subtitle,
        description: data.description,
        fabricSpec: data.fabricSpec,
        gsmWeight: data.gsmWeight ?? null,
        fitType: data.fitType,
        careInstructions: "Machine wash cold inside out. Lay flat to dry.",
        sizeGuideKey: "HOODIE",
        priceUsdCents: Math.round(data.priceUsdDollars * 100),
        priceLkr: data.priceLkr,
        badge: data.badge ?? "NEW_DROP",
        isFeatured: true,
        isPublished: true,
        categoryId: data.categoryId,
        images: {
          create: [
            {
              url: data.imageUrl,
              alt: `${data.name} in ${data.colorName}`,
              colorName: data.colorName,
              position: 0,
              isHoverImage: false,
            },
          ],
        },
        variants: {
          create: ["S", "M", "L", "XL"].map((size) => ({
            sku: `${skuPrefix}-${size}`,
            colorName: data.colorName,
            colorHex: data.colorHex,
            size,
            stock: data.initialStockPerSize,
          })),
        },
      },
      include: {
        category: { select: { name: true, slug: true } },
        images: true,
        variants: true,
      },
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (error) {
    console.error("[ADMIN_CREATE_PRODUCT_ERROR]", error);
    return NextResponse.json(
      { error: "Unable to create product." },
      { status: 500 }
    );
  }
}
