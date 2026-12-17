import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { cookies } from "next/headers";
import { MarketProvider } from "@/components/providers/MarketProvider";
import { CartProvider } from "@/components/providers/CartProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { StorefrontOverlays } from "@/components/storefront/CartDrawer";
import { CookieConsentManager } from "@/components/legal/CookieConsent";
import { getCartUpsellProducts, getCategories } from "@/lib/catalog";
import { getCurrentUser } from "@/lib/auth";
import { BRAND } from "@/lib/brand";
import type { MarketCode } from "@/lib/currency";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} — Heavyweight Minimalist Streetwear`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.description,
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  openGraph: {
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.description,
    type: "website",
    siteName: BRAND.name,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFFFFF",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [cookieStore, categories, upsellProducts, currentUser] =
    await Promise.all([
      cookies(),
      getCategories(),
      getCartUpsellProducts(),
      getCurrentUser(),
    ]);

  const marketCookie = cookieStore.get("cloudloom_market")?.value;
  const initialMarket: MarketCode = marketCookie === "LK" ? "LK" : "GLOBAL";

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const orgJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: BRAND.name,
      url: siteUrl,
      description: BRAND.description,
      email: BRAND.supportEmail,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: BRAND.name,
      url: siteUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}/collections?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ];

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-canvas text-obsidian antialiased"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <MarketProvider initialMarket={initialMarket}>
          <CartProvider upsellProducts={upsellProducts}>
            <div className="flex min-h-screen flex-col">
              <Header
                categories={categories}
                currentUser={
                  currentUser
                    ? {
                        name: currentUser.name,
                        email: currentUser.email,
                        role: currentUser.role,
                      }
                    : null
                }
              />
              <main className="flex-1">{children}</main>
              <Footer categories={categories} />
            </div>
            <StorefrontOverlays />
            <CookieConsentManager />
          </CartProvider>
        </MarketProvider>
      </body>
    </html>
  );
}
