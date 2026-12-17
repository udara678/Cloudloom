import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "subtle";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      fullWidth = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-medium tracking-[0.12em] uppercase transition-all duration-200 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian focus-visible:ring-offset-2 disabled:opacity-45 disabled:pointer-events-none",
          {
            "bg-obsidian text-white hover:bg-obsidian-soft active:scale-[0.99]":
              variant === "primary",
            "bg-transparent text-obsidian border border-obsidian hover:bg-obsidian hover:text-white":
              variant === "secondary",
            "bg-stone text-obsidian border border-border hover:bg-surface":
              variant === "subtle",
            "bg-transparent text-obsidian hover:bg-stone": variant === "ghost",
          },
          {
            "min-h-[38px] px-4 text-[11px]": size === "sm",
            "min-h-[44px] px-6 text-[11px]": size === "md",
            "min-h-[52px] px-8 text-xs": size === "lg",
          },
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
