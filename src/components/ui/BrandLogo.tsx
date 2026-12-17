import React from "react";
import { cn } from "@/lib/cn";

export function BrandLogo({
  className,
  showMark = true,
  inverted = false,
}: {
  className?: string;
  showMark?: boolean;
  inverted?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 select-none",
        inverted ? "text-white" : "text-obsidian",
        className
      )}
    >
      {showMark && (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          {/* Minimalist architectural weave mark */}
          <rect
            x="2"
            y="2"
            width="20"
            height="20"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="M7 8.5H17M7 12H14.5M7 15.5H17"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="square"
          />
        </svg>
      )}
      <span className="font-display text-[15px] font-semibold tracking-[0.26em] uppercase">
        CLOUDLOOM
      </span>
    </span>
  );
}
