import assert from "node:assert/strict";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3000";

async function checkRoute(path, expectedStatus = 200, mustInclude = []) {
  const res = await fetch(`${BASE}${path}`, { redirect: "manual" });
  assert.equal(
    res.status,
    expectedStatus,
    `Expected ${expectedStatus} for ${path}, got ${res.status}`
  );
  if (mustInclude.length > 0) {
    const text = await res.text();
    for (const needle of mustInclude) {
      assert.ok(
        text.includes(needle),
        `Expected ${path} response to contain "${needle}"`
      );
    }
  }
  return res;
}

async function main() {
  console.log(`Running CLOUDLOOM E2E Smoke Suite against ${BASE}...`);

  // 1. Storefront & Discovery
  const homeRes = await checkRoute("/", 200, [
    "CLOUDLOOM",
    "Architectural Comfort.",
    "application/ld+json",
  ]);
  assert.ok(homeRes.headers.get("content-security-policy"), "Missing CSP header");
  assert.ok(homeRes.headers.get("strict-transport-security"), "Missing HSTS header");
  assert.equal(homeRes.headers.get("x-frame-options"), "DENY");
  console.log("  [PASS] Storefront Home + Security Headers (CSP, HSTS, X-Frame-Options)");

  await checkRoute("/collections", 200, ["All Garments"]);
  await checkRoute("/collections/hoodies-fleece", 200, ["Hoodies"]);
  await checkRoute("/collections/new-drop", 200, ["New Arrivals"]);
  await checkRoute("/lookbook", 200, ["Concrete &amp; Weight"]);
  console.log("  [PASS] Collections & Interactive Lookbook");

  // 2. PDP + JSON-LD + Branded 404
  await checkRoute("/products/core-420-boxy-hoodie", 200, [
    "Core 420 GSM Boxy Hoodie",
    "application/ld+json",
    "Verified Reviews",
  ]);
  await checkRoute("/products/does-not-exist-999", 404, ["Archive Missing"]);
  console.log("  [PASS] PDP + Product JSON-LD + Branded 404");

  // 3. Checkout, Account & Tracking pages
  await checkRoute("/checkout", 200);
  await checkRoute("/track-order", 200, ["Track Your Order"]);
  await checkRoute("/account", 200, ["CLOUDLOOM Identity"]);
  console.log("  [PASS] Checkout, Track Order & Account Gate");

  // 4. Legal, SEO & PWA Manifest
  for (const legal of [
    "/privacy-policy",
    "/terms-of-service",
    "/returns-policy",
    "/shipping-policy",
    "/cookie-policy",
    "/accessibility",
  ]) {
    await checkRoute(legal, 200);
  }
  await checkRoute("/sitemap.xml", 200, [
    "/products/core-420-boxy-hoodie",
    "/privacy-policy",
  ]);
  await checkRoute("/robots.txt", 200, ["Disallow: /admin"]);
  await checkRoute("/manifest.webmanifest", 200, ["CLOUDLOOM"]);
  console.log("  [PASS] All 6 Legal Pages, Dynamic Sitemap, Robots & Manifest");

  // 5. RBAC Enforcement
  await checkRoute("/admin", 307);
  const unauthAdminApi = await fetch(`${BASE}/api/admin/coupons`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(unauthAdminApi.status, 403);
  console.log("  [PASS] Admin RBAC Route Redirect (307) & API Guard (403)");

  // 6. Health & Catalog APIs
  const healthRes = await fetch(`${BASE}/api/health`);
  const health = await healthRes.json();
  assert.equal(health.status, "ok");
  assert.equal(health.database, "connected");
  assert.ok(health.catalog.products >= 6);
  console.log(
    `  [PASS] /api/health (${health.catalog.products} products, ${health.catalog.variants} SKUs)`
  );

  console.log("ALL CLOUDLOOM E2E CHECKS PASSED!");
}

main().catch((err) => {
  console.error("E2E FAILED:", err);
  process.exit(1);
});
