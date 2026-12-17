import test from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import {
  generatePayHereHash,
  verifyPayHereNotification,
} from "../src/lib/payments/payhere";
import { checkRateLimit } from "../src/lib/rate-limit";

test("PayHere MD5 checkout hash and notify_url signature verification", () => {
  process.env.PAYHERE_MERCHANT_ID = "1220001";
  process.env.PAYHERE_MERCHANT_SECRET = "TestMerchantSecret_2026";

  const { hash, formattedAmount } = generatePayHereHash({
    orderId: "CL-2026-999001",
    amount: 24500,
    currency: "LKR",
  });

  assert.equal(formattedAmount, "24500.00");
  assert.equal(hash.length, 32);

  // Build authentic PayHere server webhook signature
  const secretHash = crypto
    .createHash("md5")
    .update("TestMerchantSecret_2026")
    .digest("hex")
    .toUpperCase();
  const validSig = crypto
    .createHash("md5")
    .update(`1220001CL-2026-99900124500.00LKR2${secretHash}`)
    .digest("hex")
    .toUpperCase();

  assert.equal(
    verifyPayHereNotification({
      merchant_id: "1220001",
      order_id: "CL-2026-999001",
      payhere_amount: "24500.00",
      payhere_currency: "LKR",
      status_code: "2",
      md5sig: validSig,
    }),
    true
  );

  // Tampered amount must fail verification
  assert.equal(
    verifyPayHereNotification({
      merchant_id: "1220001",
      order_id: "CL-2026-999001",
      payhere_amount: "100.00",
      payhere_currency: "LKR",
      status_code: "2",
      md5sig: validSig,
    }),
    false
  );
});

test("Rate limiter enforces window ceiling and isolates keys", () => {
  const keyA = `test-unit-a-${Date.now()}`;
  const keyB = `test-unit-b-${Date.now()}`;

  assert.equal(checkRateLimit({ key: keyA, limit: 2, windowMs: 60_000 }).allowed, true);
  assert.equal(checkRateLimit({ key: keyA, limit: 2, windowMs: 60_000 }).allowed, true);
  const blocked = checkRateLimit({ key: keyA, limit: 2, windowMs: 60_000 });
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);

  // Separate IP / endpoint bucket remains unaffected
  assert.equal(checkRateLimit({ key: keyB, limit: 2, windowMs: 60_000 }).allowed, true);
});
