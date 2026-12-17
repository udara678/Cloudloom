import React from "react";
import { cn } from "@/lib/cn";

export type BadgeTone =
  | "neutral"
  | "obsidian"
  | "moss"
  | "crimson"
  | "outline";

const BADGE_LABELS: Record<string, { label: string; tone: BadgeTone }> = {
  NEW_DROP: { label: "New Drop", tone: "obsidian" },
  BEST_SELLER: { label: "Best Seller", tone: "neutral" },
  LIMITED: { label: "Limited", tone: "outline" },
  SALE: { label: "Archive Sale", tone: "crimson" },
  LOW_STOCK: { label: "Low Stock", tone: "crimson" },
  SOLD_OUT: { label: "Sold Out", tone: "outline" },
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] uppercase leading-none",
        {
          "bg-stone text-obsidian border border-border": tone === "neutral",
          "bg-obsidian text-white": tone === "obsidian",
          "bg-moss-soft text-moss": tone === "moss",
          "bg-crimson-soft text-crimson": tone === "crimson",
          "bg-white/90 text-obsidian border border-obsidian/20 backdrop-blur-xs":
            tone === "outline",
        },
        className
      )}
    >
      {children}
    </span>
  );
}

export function ProductBadge({
  code,
  className,
}: {
  code?: string | null;
  className?: string;
}) {
  if (!code) return null;
  const spec = BADGE_LABELS[code] ?? { label: code, tone: "neutral" as BadgeTone };
  return (
    <Badge tone={spec.tone} className={className}>
      {spec.label}
    </Badge>
  );
}
