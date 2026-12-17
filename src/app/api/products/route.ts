import { NextRequest, NextResponse } from "next/server";
import { getCatalogProducts } from "@/lib/catalog";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") ?? undefined;
    const search = searchParams.get("q") ?? undefined;
    const fit = searchParams.get("fit")?.toUpperCase();
    const size = searchParams.get("size")?.toUpperCase();
    const color = searchParams.get("color")?.toLowerCase();
    const inStockOnly = searchParams.get("inStock") === "true";
    const sort = searchParams.get("sort") ?? "featured";
    const currency = searchParams.get("currency") === "LKR" ? "LKR" : "USD";
    const featured = searchParams.get("featured") === "true";

    let products = await getCatalogProducts({
      categorySlug: category,
      featuredOnly: featured || undefined,
      search,
    });

    if (fit) {
      products = products.filter((p) => p.fitType === fit);
    }

    if (size) {
      products = products.filter((p) =>
        p.variants.some((v) => v.size.toUpperCase() === size && v.stock > 0)
      );
    }

    if (color) {
      products = products.filter((p) =>
        p.variants.some((v) => v.colorName.toLowerCase().includes(color))
      );
    }

    if (inStockOnly) {
      products = products.filter((p) => p.variants.some((v) => v.stock > 0));
    }

    if (sort === "price-asc") {
      products.sort((a, b) =>
        currency === "LKR"
          ? a.priceLkr - b.priceLkr
          : a.priceUsdCents - b.priceUsdCents
      );
    } else if (sort === "price-desc") {
      products.sort((a, b) =>
        currency === "LKR"
          ? b.priceLkr - a.priceLkr
          : b.priceUsdCents - a.priceUsdCents
      );
    } else if (sort === "newest") {
      products.reverse();
    }

    return NextResponse.json({ count: products.length, products });
  } catch (error) {
    console.error("[GET_PRODUCTS_ERROR]", error);
    return NextResponse.json(
      { error: "Unable to load catalog products." },
      { status: 500 }
    );
  }
}
