# CLOUDLOOM — Production Minimalist Streetwear E-Commerce Platform

Complete, mobile-first, custom full-stack e-commerce storefront and Studio Operations Console (OMS) for **CLOUDLOOM** — engineered for dual-market **Global (`USD` / Stripe)** and **Sri Lanka (`LKR` / PayHere & Cash on Delivery)** commerce.

## Key Capabilities

- **Modern Storefront & Discovery:** Sticky Mega-Menu, Predictive Search (`Ctrl+K`), Hover 2nd-Image product cards, Live Color Swatches, Quick-Add overlays, URL-synced multi-facet Collection filters, and an Interactive **"Shop the Look" Lookbook**.
- **High-Converting Product Page (PDP):** Swipeable mobile gallery + desktop zoom lightbox, stock-aware size matrix (`XS–XL`), interactive `cm`/`in` Size Guide modal, Mobile Sticky Add-to-Cart bar, Back-in-Stock waitlist alerts, Verified Reviews with Fit Consensus Meter, and JSON-LD `Product` schema.
- **Zero-Trust Checkout & Payments:** Slide-out Cart Drawer with Free Shipping Progress Bar, in-cart upsells, server-validated promo codes (`CLOUD15`, `WELCOME20`, `FREESHIP`), atomic inventory decrement transactions, Stripe (USD), PayHere MD5-signed checkout (LKR), Sri Lanka COD, idempotent signed webhooks, printable order receipts, and `/track-order`.
- **Customer Portal & RBAC Studio Admin (`/account` & `/admin`):** Order history, saved addresses, wishlist, dual-market revenue KPIs, inline SKU stock management, new product drop publisher, order fulfillment + tracking dispatch, coupon engine, and waitlist/newsletter leads.
- **Compliance, SEO & Security:** GDPR / CCPA / Sri Lanka PDPA Privacy Policy, Terms of Service, Returns, Shipping, Cookie Policy + interactive Cookie Consent Manager, Accessibility Statement (WCAG 2.1 AA), dynamic `/sitemap.xml`, `/robots.txt`, PWA manifest, sliding-window API rate limiting, and CSP/HSTS headers.

## Quick Start (Local Development)

```bash
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Quality Assurance & Verification Scripts

```bash
npm run typecheck   # Strict TypeScript check
npm test            # Unit & Prisma integration tests (currency, PayHere MD5, rate limiter, checkout engine)
npm run build       # Production Next.js build
npm run test:e2e    # Full-stack E2E smoke test (set BASE_URL=http://localhost:3000)
```

### Seeded Demo Accounts
- **Admin Studio (`/admin`):** `admin@cloudloom.studio` / `CloudloomAdmin2026!`
- **Customer (`/account`):** `alex@example.com` / `Customer2026!`

### Seeded Promo Codes
- `CLOUD15` — 15% off Drop 01 orders
- `WELCOME20` — $20 off International (USD) orders over $150
- `FREESHIP` — Complimentary Express Shipping (Global & Sri Lanka)

## Production Deployment

See [DEPLOYMENT_RUNBOOK.md](./DEPLOYMENT_RUNBOOK.md) for the complete Vercel + PostgreSQL (Supabase/Neon) + Stripe/PayHere live cutover + SPF/DKIM/DMARC email setup guide.
