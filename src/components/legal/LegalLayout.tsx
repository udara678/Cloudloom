import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/cn";

export const LEGAL_NAV = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-of-service", label: "Terms of Service" },
  { href: "/returns-policy", label: "Returns & Refunds" },
  { href: "/shipping-policy", label: "Shipping Policy" },
  { href: "/cookie-policy", label: "Cookie Policy" },
  { href: "/accessibility", label: "Accessibility" },
] as const;

export function LegalLayout({
  title,
  subtitle,
  activeHref,
  effectiveDate = "December 1, 2026",
  sections,
  children,
}: {
  title: string;
  subtitle: string;
  activeHref: string;
  effectiveDate?: string;
  sections: { id: string; label: string }[];
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-canvas">
      {/* Header Band */}
      <section className="border-b border-border bg-stone/70">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-slate"
          >
            <Link href="/" className="hover:text-obsidian">
              Home
            </Link>
            <span>/</span>
            <span className="text-obsidian">{title}</span>
          </nav>

          <div className="mt-4 max-w-3xl space-y-2.5">
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-slate">{subtitle}</p>
            <p className="pt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-slate">
              Effective Date: {effectiveDate} · Applicable to Global & Sri Lanka
              Operations
            </p>
          </div>

          {/* Horizontal Legal Navigation Pills */}
          <div className="mt-7 flex gap-2 overflow-x-auto pb-1">
            {LEGAL_NAV.map((item) => {
              const active = item.href === activeHref;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "shrink-0 border px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.13em] transition-colors",
                    active
                      ? "border-obsidian bg-obsidian text-white"
                      : "border-border bg-canvas text-obsidian hover:border-obsidian"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content + Sticky TOC */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
        {/* Sidebar Table of Contents */}
        <aside className="lg:col-span-3">
          <div className="lg:sticky lg:top-24 space-y-6">
            <div className="border border-border bg-stone/60 p-5 space-y-3">
              <p className="editorial-label text-slate">On This Page</p>
              <ul className="space-y-2 text-xs">
                {sections.map((sec, idx) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className="flex items-start gap-2 text-slate hover:text-obsidian transition-colors"
                    >
                      <span className="font-mono text-[10px] text-slate-light pt-0.5">
                        0{idx + 1}
                      </span>
                      <span>{sec.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-border bg-canvas p-5 space-y-2 text-xs">
              <div className="flex items-center gap-2 font-semibold uppercase tracking-[0.12em] text-obsidian">
                <ShieldCheck className="h-4 w-4" />
                <span>Compliance Desk</span>
              </div>
              <p className="text-slate leading-relaxed">
                Data requests, legal notices, or order disputes:
              </p>
              <p className="font-mono text-[11px] text-obsidian">
                {BRAND.privacyEmail}
              </p>
              <p className="font-mono text-[11px] text-slate">
                {BRAND.supportEmail}
              </p>
            </div>
          </div>
        </aside>

        {/* Policy Body */}
        <article className="lg:col-span-9 space-y-10 text-sm leading-relaxed text-slate [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-obsidian [&_h2]:mb-3 [&_h3]:font-display [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:uppercase [&_h3]:tracking-[0.1em] [&_h3]:text-obsidian [&_h3]:mt-4 [&_h3]:mb-2 [&_strong]:text-obsidian [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5">
          {children}
        </article>
      </div>
    </div>
  );
}
