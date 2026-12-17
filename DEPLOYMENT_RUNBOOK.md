# CLOUDLOOM — Production Launch & Cutover Runbook

Complete industry deployment guide for launching **CLOUDLOOM** live on **Vercel + PostgreSQL (Supabase / Neon) + Stripe (Global USD) + PayHere & COD (Sri Lanka LKR) + Resend**.

---

## 1. Provision Production PostgreSQL (Supabase or Neon)

1. Create a new PostgreSQL database project in **Supabase** (Singapore `ap-southeast-1` region gives lowest latency for both Sri Lanka and global traffic) or **Neon**.
2. Copy the **Pooled Connection String** (`DATABASE_URL`) and **Direct Connection String** (`DIRECT_URL`).
3. Switch Prisma to PostgreSQL:
   ```bash
   cp prisma/schema.postgresql.prisma prisma/schema.prisma
   ```
4. Run schema push and seed against production DB:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```
5. **Security Step:** Immediately sign in to `/admin` and change the default seeded admin password before opening public traffic (or remove the demo quick-fill buttons in `src/components/account/AuthGate.tsx` for real commercial launch).

---

## 2. Configure Production Environment Variables (Vercel)

Add the following secrets in **Vercel Project Settings → Environment Variables**:

| Variable | Value / Notes |
| :--- | :--- |
| `DATABASE_URL` | Pooled PostgreSQL URL (`?pgbouncer=true` on Supabase) |
| `DIRECT_URL` | Direct PostgreSQL URL (for Prisma migrations) |
| `AUTH_SECRET` | Generate with `openssl rand -base64 32` (min 32 chars) |
| `NEXT_PUBLIC_SITE_URL` | `https://yourdomain.com` (enables strict `Secure` cookies & canonical SEO) |
| `STRIPE_SECRET_KEY` | Live Stripe Secret Key (`sk_live_...`) |
| `STRIPE_WEBHOOK_SECRET` | Live Webhook Signing Secret (`whsec_...`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Live Publishable Key (`pk_live_...`) |
| `PAYHERE_MERCHANT_ID` | Live PayHere Merchant ID |
| `PAYHERE_MERCHANT_SECRET` | Live PayHere Merchant Secret (whitelisted for your domain) |
| `PAYHERE_SANDBOX` | `"false"` in production |
| `RESEND_API_KEY` | Resend production API key (`re_...`) |
| `EMAIL_FROM` | `CLOUDLOOM <orders@yourdomain.com>` |

---

## 3. Webhook Endpoints & Payment Live Cutover

### Stripe (Global USD)
1. In **Stripe Dashboard → Developers → Webhooks → Add endpoint**:
   - Endpoint URL: `https://yourdomain.com/api/webhooks/stripe`
   - Events to listen to:
     - `checkout.session.completed`
     - `checkout.session.expired`
2. Paste the generated signing secret into `STRIPE_WEBHOOK_SECRET`.

### PayHere (Sri Lanka LKR)
1. In **PayHere Merchant Portal → Integrations → Domains & Credentials**:
   - Whitelist `yourdomain.com`
   - Set Notify URL: `https://yourdomain.com/api/webhooks/payhere`
2. Verify `PAYHERE_SANDBOX="false"` and copy your live Merchant Secret into `PAYHERE_MERCHANT_SECRET`.

---

## 4. Custom Domain, SSL & Email Deliverability (SPF / DKIM / DMARC)

1. Connect your domain (`cloudloom.studio` or your brand domain) in **Vercel → Domains** (SSL certificate provisions automatically via Let's Encrypt).
2. In **Resend → Domains → Add Domain**, add the DNS records at your registrar/Cloudflare:
   - **SPF (`TXT`)**: Authorizes Resend to send on behalf of your domain
   - **DKIM (`TXT` / `CNAME`)**: Cryptographically signs Order Confirmation & Shipping emails
   - **DMARC (`TXT`)**: `_dmarc.yourdomain.com` → `v=DMARC1; p=quarantine; rua=mailto:postmaster@yourdomain.com`
3. Verify domain status is **Verified** in Resend so transactional receipts never land in Spam.

---

## 5. Final Pre-Launch Smoke Test Checklist

- [ ] Run `npm run typecheck && npm test && npm run build` with 0 errors
- [ ] Run `BASE_URL=https://yourdomain.com npm run test:e2e` against production
- [ ] Run one live `\$1` Stripe test order (verify webhook marks order `PAID`, decrements stock, sends Resend receipt) and refund it
- [ ] Run one live `Rs. 100` PayHere order + one Sri Lanka COD order, update tracking ID in `/admin`, confirm live `/track-order` updates
- [ ] Submit `https://yourdomain.com/sitemap.xml` in **Google Search Console**
- [ ] Test a product URL in **Google Rich Results Test** (verify `Product`, `Offer`, `AggregateRating`, `BreadcrumbList` JSON-LD)
- [ ] Check security headers (`CSP`, `HSTS`, `X-Frame-Options`) on [securityheaders.com](https://securityheaders.com)
- [ ] Enable automated daily PostgreSQL backups in Supabase / Neon and connect **Sentry** error alerts

---

## 6. Portfolio / Client Presentation Playbook (Fiverr & Upwork)

To showcase this build to high-ticket fashion e-commerce clients:
1. **Mobile-First Mockups (375px):** Capture the PDP swipeable gallery + **Mobile Sticky Add-to-Cart bar**, Slide-Out Cart Drawer with **Free Shipping Progress Bar**, and Interactive **Size Guide (`cm` / `in`) Popup**.
2. **15-Second Interaction Demo Clip:** Record: Hover 2nd-image swap → Color Swatch switch → Quick-Add size → Slide-Out Cart Drawer with 1-click Upsell + `CLOUD15` promo → Live Dual-Market `USD ↔ LKR` toggle.
3. **Highlight Senior Production Differentiators:** Point out the **Interactive Shop-the-Look Lookbook**, **RBAC Studio Admin OMS (`/admin`)**, **GDPR/CCPA/PDPA Privacy Policy + Cookie Consent Manager**, and **Atomic Anti-Oversell Inventory Transactions**.
