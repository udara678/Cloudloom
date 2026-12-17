import test from "node:test";
import assert from "node:assert/strict";
import {
  formatMoney,
  getFreeShippingProgress,
  getProductPricing,
  MARKETS,
} from "../src/lib/currency";
import { cmToInches, SIZE_GUIDES } from "../src/lib/size-guides";

test("formatMoney formats USD cents and LKR whole rupees accurately", () => {
  assert.equal(formatMoney(12800, "USD"), "$128.00");
  assert.equal(formatMoney(12800, "USD", { trimZeroCents: true }), "$128");
  assert.equal(formatMoney(12850, "USD", { trimZeroCents: true }), "$128.50");
  assert.equal(formatMoney(24500, "LKR"), "Rs. 24,500");
});

test("getProductPricing selects market-specific pricing cleanly", () => {
  const sample = {
    priceUsdCents: 14800,
    compareAtUsdCents: 17500,
    priceLkr: 28500,
    compareAtLkr: 33500,
  };
  assert.deepEqual(getProductPricing(sample, "USD"), {
    price: 14800,
    compareAt: 17500,
  });
  assert.deepEqual(getProductPricing(sample, "LKR"), {
    price: 28500,
    compareAt: 33500,
  });
});

test("getFreeShippingProgress calculates Global USD threshold ($120)", () => {
  const half = getFreeShippingProgress(6000, "USD");
  assert.equal(half.unlocked, false);
  assert.equal(half.percent, 50);
  assert.equal(half.remaining, 6000);
  assert.equal(half.remainingFormatted, "$60");

  const unlocked = getFreeShippingProgress(MARKETS.GLOBAL.freeShippingThreshold, "USD");
  assert.equal(unlocked.unlocked, true);
  assert.equal(unlocked.percent, 100);
  assert.equal(unlocked.remaining, 0);
});

test("getFreeShippingProgress calculates Sri Lanka LKR threshold (Rs. 18,000)", () => {
  const partial = getFreeShippingProgress(9000, "LKR");
  assert.equal(partial.unlocked, false);
  assert.equal(partial.percent, 50);
  assert.equal(partial.remainingFormatted, "Rs. 9,000");

  const over = getFreeShippingProgress(24500, "LKR");
  assert.equal(over.unlocked, true);
  assert.equal(over.percent, 100);
});

test("size guides cover all garment categories and convert cm to inches", () => {
  assert.equal(cmToInches(64), "25.2");
  for (const key of ["HOODIE", "TEE", "TROUSER", "OUTERWEAR", "ACCESSORY"] as const) {
    assert.ok(SIZE_GUIDES[key].rows.length > 0, `Missing rows for ${key}`);
  }
});
