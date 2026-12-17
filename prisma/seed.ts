import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding CLOUDLOOM database...");

  // 1. Users (Admin + Demo Customer)
  const [adminHash, customerHash] = await Promise.all([
    bcrypt.hash("CloudloomAdmin2026!", 12),
    bcrypt.hash("Customer2026!", 12),
  ]);

  const admin = await prisma.user.upsert({
    where: { email: "admin@cloudloom.studio" },
    update: {},
    create: {
      email: "admin@cloudloom.studio",
      passwordHash: adminHash,
      name: "CLOUDLOOM Studio Admin",
      role: "ADMIN",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "alex@example.com" },
    update: {},
    create: {
      email: "alex@example.com",
      passwordHash: customerHash,
      name: "Alex Perera",
      phone: "+94 77 412 8890",
      role: "CUSTOMER",
    },
  });

  // 2. Categories
  const categoriesData = [
    {
      name: "Hoodies & Fleece",
      slug: "hoodies-fleece",
      description: "420 GSM pre-shrunk organic cotton French terry silhouettes.",
      imageUrl: "/images/products/hoodie-obsidian-studio.jpg",
      displayOrder: 1,
    },
    {
      name: "Tailored Bottoms",
      slug: "tailored-bottoms",
      description: "Double-pleated wide-leg architectural trousers built for drape.",
      imageUrl: "/images/products/trouser-charcoal-studio.jpg",
      displayOrder: 2,
    },
    {
      name: "Heavyweight Tees",
      slug: "heavyweight-tees",
      description: "280 GSM boxy jerseys with structured mock-rib collars.",
      imageUrl: "/images/products/tee-bone-front.jpg",
      displayOrder: 3,
    },
    {
      name: "Uniform Sets",
      slug: "uniform-sets",
      description: "Curated tonal pairings engineered for effortless everyday weight.",
      imageUrl: "/images/products/lookbook-drop01.jpg",
      displayOrder: 4,
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categories[cat.slug] = record.id;
  }

  // 3. Products, Images & Multi-Color/Size Variants
  const productsSeed = [
    {
      name: "Core 420 GSM Boxy Hoodie",
      slug: "core-420-boxy-hoodie",
      subtitle: "Heavyweight French Terry · Drop Shoulder",
      description:
        "Cut from custom-milled 420 GSM 100% organic combed cotton French terry. Engineered with a structured double-lined drawstring-free hood, dropped shoulder seams, and dense 2x2 ribbed cuffs that hold architectural volume wash after wash.",
      fabricSpec: "100% Organic Cotton French Terry · 420 GSM · Pre-shrunk",
      gsmWeight: 420,
      fitType: "BOXY",
      careInstructions:
        "Machine wash cold inside out with like colors. Lay flat to dry. Do not tumble dry or bleach.",
      modelInfo:
        'Male model is 185 cm / 6\'1" wearing Size L (Obsidian). Female model is 173 cm / 5\'8" wearing Size S (Warm Bone).',
      sizeGuideKey: "HOODIE",
      priceUsdCents: 12800,
      compareAtUsdCents: null,
      priceLkr: 24500,
      compareAtLkr: null,
      badge: "NEW_DROP",
      isFeatured: true,
      categorySlug: "hoodies-fleece",
      images: [
        {
          url: "/images/products/hoodie-obsidian-studio.jpg",
          alt: "Core 420 GSM Boxy Hoodie in Obsidian Black — Studio Front",
          colorName: "Obsidian Black",
          position: 0,
          isHoverImage: false,
        },
        {
          url: "/images/products/hoodie-obsidian-editorial.jpg",
          alt: "Core 420 GSM Boxy Hoodie in Obsidian Black — On-Model Fit",
          colorName: "Obsidian Black",
          position: 1,
          isHoverImage: true,
        },
        {
          url: "/images/products/hoodie-bone-studio.jpg",
          alt: "Core 420 GSM Boxy Hoodie in Warm Bone — Studio Front",
          colorName: "Warm Bone",
          position: 2,
          isHoverImage: false,
        },
        {
          url: "/images/products/hoodie-bone-editorial.jpg",
          alt: "Core 420 GSM Boxy Hoodie in Warm Bone — On-Model Fit",
          colorName: "Warm Bone",
          position: 3,
          isHoverImage: true,
        },
      ],
      variants: [
        { sku: "CL-HD01-OBS-XS", colorName: "Obsidian Black", colorHex: "#141414", size: "XS", stock: 8 },
        { sku: "CL-HD01-OBS-S", colorName: "Obsidian Black", colorHex: "#141414", size: "S", stock: 16 },
        { sku: "CL-HD01-OBS-M", colorName: "Obsidian Black", colorHex: "#141414", size: "M", stock: 22 },
        { sku: "CL-HD01-OBS-L", colorName: "Obsidian Black", colorHex: "#141414", size: "L", stock: 3 }, // Low stock demo
        { sku: "CL-HD01-OBS-XL", colorName: "Obsidian Black", colorHex: "#141414", size: "XL", stock: 0 }, // Sold out -> Back in stock demo
        { sku: "CL-HD01-BON-XS", colorName: "Warm Bone", colorHex: "#E7E2D8", size: "XS", stock: 10 },
        { sku: "CL-HD01-BON-S", colorName: "Warm Bone", colorHex: "#E7E2D8", size: "S", stock: 19 },
        { sku: "CL-HD01-BON-M", colorName: "Warm Bone", colorHex: "#E7E2D8", size: "M", stock: 14 },
        { sku: "CL-HD01-BON-L", colorName: "Warm Bone", colorHex: "#E7E2D8", size: "L", stock: 11 },
        { sku: "CL-HD01-BON-XL", colorName: "Warm Bone", colorHex: "#E7E2D8", size: "XL", stock: 4 },
      ],
    },
    {
      name: "Monolith Fleece Pullover",
      slug: "monolith-fleece-pullover",
      subtitle: "Brushed Heavyweight Fleece · Warm Bone Edition",
      description:
        "Our signature architectural pullover rendered in unbleached Warm Bone. Soft brushed interior meets a crisp dry-hand exterior for effortless layering over wide tailored silhouettes.",
      fabricSpec: "100% Combed Organic Cotton · 420 GSM Brushed Back",
      gsmWeight: 420,
      fitType: "OVERSIZED",
      careInstructions:
        "Gentle cold wash. Reshape while damp and dry flat away from direct heat.",
      modelInfo: 'Model is 173 cm / 5\'8" wearing Size S.',
      sizeGuideKey: "HOODIE",
      priceUsdCents: 13400,
      compareAtUsdCents: null,
      priceLkr: 25900,
      compareAtLkr: null,
      badge: "BEST_SELLER",
      isFeatured: true,
      categorySlug: "hoodies-fleece",
      images: [
        {
          url: "/images/products/hoodie-bone-studio.jpg",
          alt: "Monolith Fleece Pullover in Warm Bone — Studio Front",
          colorName: "Warm Bone",
          position: 0,
          isHoverImage: false,
        },
        {
          url: "/images/products/hoodie-bone-editorial.jpg",
          alt: "Monolith Fleece Pullover in Warm Bone — On-Model Fit",
          colorName: "Warm Bone",
          position: 1,
          isHoverImage: true,
        },
        {
          url: "/images/products/hoodie-obsidian-studio.jpg",
          alt: "Monolith Fleece Pullover in Obsidian Black — Studio Front",
          colorName: "Obsidian Black",
          position: 2,
          isHoverImage: false,
        },
        {
          url: "/images/products/hoodie-obsidian-editorial.jpg",
          alt: "Monolith Fleece Pullover in Obsidian Black — On-Model Fit",
          colorName: "Obsidian Black",
          position: 3,
          isHoverImage: true,
        },
      ],
      variants: [
        { sku: "CL-HD02-BON-S", colorName: "Warm Bone", colorHex: "#E7E2D8", size: "S", stock: 14 },
        { sku: "CL-HD02-BON-M", colorName: "Warm Bone", colorHex: "#E7E2D8", size: "M", stock: 18 },
        { sku: "CL-HD02-BON-L", colorName: "Warm Bone", colorHex: "#E7E2D8", size: "L", stock: 9 },
        { sku: "CL-HD02-BON-XL", colorName: "Warm Bone", colorHex: "#E7E2D8", size: "XL", stock: 2 },
        { sku: "CL-HD02-OBS-S", colorName: "Obsidian Black", colorHex: "#141414", size: "S", stock: 11 },
        { sku: "CL-HD02-OBS-M", colorName: "Obsidian Black", colorHex: "#141414", size: "M", stock: 15 },
        { sku: "CL-HD02-OBS-L", colorName: "Obsidian Black", colorHex: "#141414", size: "L", stock: 7 },
      ],
    },
    {
      name: "Architectural Pleated Wide Trouser",
      slug: "architectural-pleated-trouser",
      subtitle: "Double Front Pleat · Fluid Heavy Twill",
      description:
        "Tailored wide-leg trousers engineered to pair seamlessly with heavyweight streetwear tops. Features deep double front pleats, concealed waist closure, and a crisp full-length break.",
      fabricSpec: "68% Organic Cotton / 29% Recycled Wool-Poly / 3% Elastane · 310 GSM",
      gsmWeight: 310,
      fitType: "RELAXED",
      careInstructions: "Cold gentle cycle or dry clean. Warm iron with cloth.",
      modelInfo: 'Model is 173 cm / 5\'8" wearing Size S (Deep Charcoal).',
      sizeGuideKey: "TROUSER",
      priceUsdCents: 14500,
      compareAtUsdCents: null,
      priceLkr: 27900,
      compareAtLkr: null,
      badge: "BEST_SELLER",
      isFeatured: true,
      categorySlug: "tailored-bottoms",
      images: [
        {
          url: "/images/products/trouser-charcoal-studio.jpg",
          alt: "Architectural Pleated Wide Trouser in Deep Charcoal — Studio Front",
          colorName: "Deep Charcoal",
          position: 0,
          isHoverImage: false,
        },
        {
          url: "/images/products/trouser-charcoal-editorial.jpg",
          alt: "Architectural Pleated Wide Trouser in Deep Charcoal — On-Model Drape",
          colorName: "Deep Charcoal",
          position: 1,
          isHoverImage: true,
        },
        {
          url: "/images/products/trouser-stone-editorial.jpg",
          alt: "Architectural Pleated Wide Trouser in Warm Stone — Drape View",
          colorName: "Warm Stone",
          position: 2,
          isHoverImage: false,
        },
        {
          url: "/images/products/obsidian-full-look.jpg",
          alt: "Architectural Pleated Wide Trouser in Warm Stone — Full Silhouette",
          colorName: "Warm Stone",
          position: 3,
          isHoverImage: true,
        },
      ],
      variants: [
        { sku: "CL-TR01-CHR-XS", colorName: "Deep Charcoal", colorHex: "#2E2F31", size: "XS", stock: 6 },
        { sku: "CL-TR01-CHR-S", colorName: "Deep Charcoal", colorHex: "#2E2F31", size: "S", stock: 12 },
        { sku: "CL-TR01-CHR-M", colorName: "Deep Charcoal", colorHex: "#2E2F31", size: "M", stock: 15 },
        { sku: "CL-TR01-CHR-L", colorName: "Deep Charcoal", colorHex: "#2E2F31", size: "L", stock: 8 },
        { sku: "CL-TR01-CHR-XL", colorName: "Deep Charcoal", colorHex: "#2E2F31", size: "XL", stock: 0 },
        { sku: "CL-TR01-STN-S", colorName: "Warm Stone", colorHex: "#B9B1A3", size: "S", stock: 11 },
        { sku: "CL-TR01-STN-M", colorName: "Warm Stone", colorHex: "#B9B1A3", size: "M", stock: 14 },
        { sku: "CL-TR01-STN-L", colorName: "Warm Stone", colorHex: "#B9B1A3", size: "L", stock: 9 },
      ],
    },
    {
      name: "Studio Draped Stone Trouser",
      slug: "studio-draped-stone-trouser",
      subtitle: "Tailored Wide Cut · Sanded Cotton Gabardine",
      description:
        "Precision-cut wide trousers in brushed Warm Stone gabardine. Designed with extended belt tab hardware, deep slant pockets, and effortless crease retention from studio to street.",
      fabricSpec: "100% High-Twist Cotton Gabardine · 300 GSM",
      gsmWeight: 300,
      fitType: "TAILORED",
      careInstructions: "Dry clean recommended or cold delicate wash. Steam to finish.",
      modelInfo: 'Model is 185 cm / 6\'1" wearing Size L (Warm Stone).',
      sizeGuideKey: "TROUSER",
      priceUsdCents: 14800,
      compareAtUsdCents: 17500,
      priceLkr: 28500,
      compareAtLkr: 33500,
      badge: "SALE",
      isFeatured: true,
      categorySlug: "tailored-bottoms",
      images: [
        {
          url: "/images/products/trouser-stone-editorial.jpg",
          alt: "Studio Draped Stone Trouser in Warm Stone — Front Drape",
          colorName: "Warm Stone",
          position: 0,
          isHoverImage: false,
        },
        {
          url: "/images/products/obsidian-full-look.jpg",
          alt: "Studio Draped Stone Trouser in Warm Stone — Full Silhouette",
          colorName: "Warm Stone",
          position: 1,
          isHoverImage: true,
        },
        {
          url: "/images/products/trouser-charcoal-studio.jpg",
          alt: "Studio Draped Stone Trouser in Deep Charcoal — Studio Front",
          colorName: "Deep Charcoal",
          position: 2,
          isHoverImage: false,
        },
        {
          url: "/images/products/trouser-charcoal-editorial.jpg",
          alt: "Studio Draped Stone Trouser in Deep Charcoal — On-Model Fit",
          colorName: "Deep Charcoal",
          position: 3,
          isHoverImage: true,
        },
      ],
      variants: [
        { sku: "CL-TR02-STN-S", colorName: "Warm Stone", colorHex: "#B9B1A3", size: "S", stock: 9 },
        { sku: "CL-TR02-STN-M", colorName: "Warm Stone", colorHex: "#B9B1A3", size: "M", stock: 12 },
        { sku: "CL-TR02-STN-L", colorName: "Warm Stone", colorHex: "#B9B1A3", size: "L", stock: 4 },
        { sku: "CL-TR02-STN-XL", colorName: "Warm Stone", colorHex: "#B9B1A3", size: "XL", stock: 6 },
        { sku: "CL-TR02-CHR-M", colorName: "Deep Charcoal", colorHex: "#2E2F31", size: "M", stock: 10 },
        { sku: "CL-TR02-CHR-L", colorName: "Deep Charcoal", colorHex: "#2E2F31", size: "L", stock: 7 },
      ],
    },
    {
      name: "280 GSM Structured Boxy Tee",
      slug: "280-gsm-structured-boxy-tee",
      subtitle: "Dense Combed Jersey · Mock Rib Collar",
      description:
        "An everyday foundational tee built like light outerwear. Knitted from heavy 280 GSM single-jersey cotton with a substantial 2.8 cm high-density neckline that never loses structure.",
      fabricSpec: "100% Organic Ring-Spun Cotton · 280 GSM",
      gsmWeight: 280,
      fitType: "BOXY",
      careInstructions: "Machine wash cold. Hang dry in shade.",
      modelInfo: "Unisex boxy sizing — true to size for relaxed drop-shoulder fit.",
      sizeGuideKey: "TEE",
      priceUsdCents: 5800,
      compareAtUsdCents: null,
      priceLkr: 9800,
      compareAtLkr: null,
      badge: "NEW_DROP",
      isFeatured: false,
      categorySlug: "heavyweight-tees",
      images: [
        {
          url: "/images/products/tee-bone-front.jpg",
          alt: "280 GSM Structured Boxy Tee in Warm Bone — Studio Front",
          colorName: "Warm Bone",
          position: 0,
          isHoverImage: false,
        },
        {
          url: "/images/products/tee-bone-model.jpg",
          alt: "280 GSM Structured Boxy Tee in Warm Bone — On-Model Fit",
          colorName: "Warm Bone",
          position: 1,
          isHoverImage: true,
        },
      ],
      variants: [
        { sku: "CL-TE01-BON-XS", colorName: "Warm Bone", colorHex: "#E7E2D8", size: "XS", stock: 12 },
        { sku: "CL-TE01-BON-S", colorName: "Warm Bone", colorHex: "#E7E2D8", size: "S", stock: 24 },
        { sku: "CL-TE01-BON-M", colorName: "Warm Bone", colorHex: "#E7E2D8", size: "M", stock: 30 },
        { sku: "CL-TE01-BON-L", colorName: "Warm Bone", colorHex: "#E7E2D8", size: "L", stock: 19 },
        { sku: "CL-TE01-BON-XL", colorName: "Warm Bone", colorHex: "#E7E2D8", size: "XL", stock: 11 },
      ],
    },
    {
      name: "Drop 01 Architectural Uniform Set",
      slug: "drop-01-uniform-set",
      subtitle: "Complete Two-Piece Look · Hoodie + Pleated Trouser",
      description:
        "Our flagship Drop 01 pairing combining the 420 GSM Core Boxy Hoodie with the Architectural Pleated Wide Trouser at curated set value. Engineered for immediate tonal balance.",
      fabricSpec: "420 GSM Organic French Terry + 310 GSM Tailored Twill",
      gsmWeight: 420,
      fitType: "OVERSIZED",
      careInstructions: "Wash garments separately according to individual care labels.",
      modelInfo: "Available in Obsidian/Stone and Bone/Charcoal editorial pairings.",
      sizeGuideKey: "HOODIE",
      priceUsdCents: 24500,
      compareAtUsdCents: 27300,
      priceLkr: 46900,
      compareAtLkr: 52400,
      badge: "LIMITED",
      isFeatured: true,
      categorySlug: "uniform-sets",
      images: [
        {
          url: "/images/products/obsidian-full-look.jpg",
          alt: "Drop 01 Uniform Set — Obsidian Hoodie & Warm Stone Trouser",
          colorName: "Obsidian / Stone",
          position: 0,
          isHoverImage: false,
        },
        {
          url: "/images/products/lookbook-drop01.jpg",
          alt: "Drop 01 Uniform Set — Full Campaign Lookbook",
          colorName: "Obsidian / Stone",
          position: 1,
          isHoverImage: true,
        },
        {
          url: "/images/products/bone-full-look.jpg",
          alt: "Drop 01 Uniform Set — Warm Bone Hoodie & Deep Charcoal Trouser",
          colorName: "Bone / Charcoal",
          position: 2,
          isHoverImage: false,
        },
        {
          url: "/images/products/lookbook-drop01.jpg",
          alt: "Drop 01 Uniform Set — Bone & Charcoal Campaign Frame",
          colorName: "Bone / Charcoal",
          position: 3,
          isHoverImage: true,
        },
      ],
      variants: [
        { sku: "CL-ST01-OBS-S", colorName: "Obsidian / Stone", colorHex: "#141414", size: "S", stock: 5 },
        { sku: "CL-ST01-OBS-M", colorName: "Obsidian / Stone", colorHex: "#141414", size: "M", stock: 8 },
        { sku: "CL-ST01-OBS-L", colorName: "Obsidian / Stone", colorHex: "#141414", size: "L", stock: 4 },
        { sku: "CL-ST01-BON-S", colorName: "Bone / Charcoal", colorHex: "#E7E2D8", size: "S", stock: 6 },
        { sku: "CL-ST01-BON-M", colorName: "Bone / Charcoal", colorHex: "#E7E2D8", size: "M", stock: 7 },
        { sku: "CL-ST01-BON-L", colorName: "Bone / Charcoal", colorHex: "#E7E2D8", size: "L", stock: 3 },
      ],
    },
  ];

  const seededProducts: Record<string, string> = {};

  for (const item of productsSeed) {
    const existing = await prisma.product.findUnique({
      where: { slug: item.slug },
      include: { _count: { select: { images: true } } },
    });
    if (existing) {
      seededProducts[item.slug] = existing.id;
      if (existing._count.images === 0 || process.env.FORCE_IMAGE_SYNC === "true") {
        await prisma.productImage.deleteMany({ where: { productId: existing.id } });
        await prisma.productImage.createMany({
          data: item.images.map((img) => ({ ...img, productId: existing.id })),
        });
      }
      continue;
    }

    const created = await prisma.product.create({
      data: {
        name: item.name,
        slug: item.slug,
        subtitle: item.subtitle,
        description: item.description,
        fabricSpec: item.fabricSpec,
        gsmWeight: item.gsmWeight,
        fitType: item.fitType,
        careInstructions: item.careInstructions,
        modelInfo: item.modelInfo,
        sizeGuideKey: item.sizeGuideKey,
        priceUsdCents: item.priceUsdCents,
        compareAtUsdCents: item.compareAtUsdCents,
        priceLkr: item.priceLkr,
        compareAtLkr: item.compareAtLkr,
        badge: item.badge,
        isFeatured: item.isFeatured,
        categoryId: categories[item.categorySlug],
        images: { create: item.images },
        variants: { create: item.variants },
      },
    });
    seededProducts[item.slug] = created.id;
  }

  // 4. Verified Reviews
  const existingReviews = await prisma.review.count();
  if (existingReviews === 0 && seededProducts["core-420-boxy-hoodie"]) {
    await prisma.review.createMany({
      data: [
        {
          productId: seededProducts["core-420-boxy-hoodie"],
          userId: customer.id,
          authorName: "Kavindu S.",
          rating: 5,
          fitFeedback: "TRUE_TO_SIZE",
          title: "Unbelievable fabric structure",
          body: "The hood stands on its own without drawstrings and the 420 GSM weight feels truly luxury. Delivered to Colombo within 24 hours.",
          verifiedPurchase: true,
        },
        {
          productId: seededProducts["core-420-boxy-hoodie"],
          authorName: "Daniel M.",
          rating: 5,
          fitFeedback: "TRUE_TO_SIZE",
          title: "Better drape than designer hoodies twice the price",
          body: "Ordered to London via DHL Express. Slightly cropped boxy waist sits cleanly over pleated trousers.",
          verifiedPurchase: true,
        },
        {
          productId: seededProducts["architectural-pleated-trouser"],
          authorName: "Nadia R.",
          rating: 5,
          fitFeedback: "TRUE_TO_SIZE",
          title: "Effortless wide-leg movement",
          body: "Zero bunching at the waist and the charcoal twill holds its crease all day.",
          verifiedPurchase: true,
        },
      ],
    });
  }

  // 5. Coupons
  const coupons = [
    {
      code: "CLOUD15",
      description: "15% off Drop 01 orders",
      discountType: "PERCENTAGE",
      value: 15,
      minSpendUsdCents: 8000,
      minSpendLkr: 12000,
      maxUses: 500,
    },
    {
      code: "WELCOME20",
      description: "$20 off International orders over $150",
      discountType: "FIXED_USD_CENTS",
      value: 2000,
      minSpendUsdCents: 15000,
      minSpendLkr: 0,
      maxUses: 250,
    },
    {
      code: "FREESHIP",
      description: "Complimentary Express Shipping (Global & Sri Lanka)",
      discountType: "FREE_SHIPPING",
      value: 0,
      minSpendUsdCents: 0,
      minSpendLkr: 0,
      maxUses: 1000,
    },
  ];

  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: {},
      create: c,
    });
  }

  // 6. Interactive Lookbook ("Shop the Look")
  const existingLookbook = await prisma.lookbook.findUnique({
    where: { slug: "drop-01-core-weight" },
  });

  if (existingLookbook) {
    await prisma.lookbook.update({
      where: { id: existingLookbook.id },
      data: {
        subtitle:
          "Select any numbered pin to inspect fabric weight, choose your size, and add directly to your bag.",
      },
    });
  } else {
    await prisma.lookbook.create({
      data: {
        title: "Drop 01 — Concrete & Weight",
        slug: "drop-01-core-weight",
        season: "SS26 ARCHIVE",
        subtitle:
          "Select any numbered pin to inspect fabric weight, choose your size, and add directly to your bag.",
        imageUrl: "/images/products/lookbook-drop01.jpg",
        isFeatured: true,
        hotspots: {
          create: [
            {
              productId: seededProducts["monolith-fleece-pullover"],
              xPercent: 24,
              yPercent: 42,
              label: "Monolith Fleece Pullover · Warm Bone",
            },
            {
              productId: seededProducts["core-420-boxy-hoodie"],
              xPercent: 52,
              yPercent: 40,
              label: "Core 420 GSM Boxy Hoodie · Obsidian",
            },
            {
              productId: seededProducts["architectural-pleated-trouser"],
              xPercent: 25,
              yPercent: 72,
              label: "Architectural Pleated Trouser · Charcoal",
            },
            {
              productId: seededProducts["studio-draped-stone-trouser"],
              xPercent: 50,
              yPercent: 73,
              label: "Studio Draped Trouser · Warm Stone",
            },
          ],
        },
      },
    });
  }

  console.log(
    `Seed complete: Admin (${admin.email}), ${Object.keys(categories).length} categories, ${Object.keys(seededProducts).length} products.`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
