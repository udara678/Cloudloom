import test, { after } from "node:test";
import assert from "node:assert/strict";
import { prisma } from "../src/lib/db";
import { calculateCheckoutQuote } from "../src/lib/checkout";

after(async () => {
  await prisma.$disconnect();
});

test("calculateCheckoutQuote computes authoritative USD totals and applies CLOUD15", async () => {
  const hoodie = await prisma.product.findUnique({
    where: { slug: "core-420-boxy-hoodie" },
    include: { variants: true },
  });
  assert.ok(hoodie, "Seeded hoodie must exist");

  const inStock = hoodie.variants.find((v) => v.stock >= 2);
  assert.ok(inStock, "In-stock hoodie variant must exist");

  const quote = await calculateCheckoutQuote({
    items: [{ variantId: inStock.id, quantity: 1 }],
    currency: "USD",
    shippingMethod: "STANDARD",
    couponCode: "CLOUD15",
  });

  assert.equal(quote.subtotalAmount, 12800);
  assert.equal(quote.discountAmount, 1920); // 15% of 12800
  assert.equal(quote.shippingAmount, 0); // Free express unlocked (>= $120)
  assert.equal(quote.effectiveShippingMethod, "FREE_EXPRESS");
  assert.equal(quote.totalAmount, 10880);
  assert.equal(quote.appliedCoupon?.code, "CLOUD15");
});

test("calculateCheckoutQuote rejects USD-only WELCOME20 promo on LKR orders", async () => {
  const tee = await prisma.product.findUnique({
    where: { slug: "280-gsm-structured-boxy-tee" },
    include: { variants: true },
  });
  assert.ok(tee);
  const v = tee.variants.find((x) => x.stock > 0)!;

  const quote = await calculateCheckoutQuote({
    items: [{ variantId: v.id, quantity: 2 }],
    currency: "LKR",
    shippingMethod: "STANDARD",
    couponCode: "WELCOME20",
  });

  assert.equal(quote.appliedCoupon, null);
  assert.ok(quote.couponError?.includes("USD"));
  assert.equal(quote.discountAmount, 0);
});

test("calculateCheckoutQuote blocks overselling when quantity exceeds variant stock", async () => {
  const hoodie = await prisma.product.findUnique({
    where: { slug: "core-420-boxy-hoodie" },
    include: { variants: true },
  });
  assert.ok(hoodie);
  const soldOut = hoodie.variants.find((v) => v.stock === 0);
  if (!soldOut) return;

  await assert.rejects(
    () =>
      calculateCheckoutQuote({
        items: [{ variantId: soldOut.id, quantity: 1 }],
        currency: "USD",
        shippingMethod: "STANDARD",
      }),
    /INSUFFICIENT_STOCK/
  );
});
