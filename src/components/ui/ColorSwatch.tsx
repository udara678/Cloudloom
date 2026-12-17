"use client";

import React from "react";
import { cn } from "@/lib/cn";

export interface SwatchOption {
  name: string;
  hex: string;
}

export function ColorSwatch({
  swatch,
  selected = false,
  size = "md",
  onClick,
}: {
  swatch: SwatchOption;
  selected?: boolean;
  size?: "sm" | "md";
  onClick?: () => void;
}) {
  const isLight =
    swatch.hex.toLowerCase() === "#f7f6f2" ||
    swatch.hex.toLowerCase() === "#ffffff" ||
    swatch.hex.toLowerCase() === "#e7e2d8";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Select color ${swatch.name}`}
      aria-pressed={selected}
      title={swatch.name}
      className={cn(
        "relative rounded-full transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian focus-visible:ring-offset-2",
        size === "sm" ? "h-4 w-4 p-[2px]" : "h-7 w-7 p-[3px]",
        selected
          ? "ring-1 ring-obsidian ring-offset-2 ring-offset-white"
          : "hover:ring-1 hover:ring-slate-light hover:ring-offset-1"
      )}
    >
      <span
        className={cn(
          "block h-full w-full rounded-full",
          isLight && "border border-border"
        )}
        style={{ backgroundColor: swatch.hex }}
      />
    </button>
  );
}
