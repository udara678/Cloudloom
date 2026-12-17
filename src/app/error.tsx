"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { BRAND } from "@/lib/brand";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[CLOUDLOOM_ERROR_BOUNDARY]", error);
  }, [error]);

  return (
    <section className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <p className="editorial-label text-crimson">Temporary Interruption</p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight">
        Something went wrong loading this view.
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate">
        Our studio systems have logged the issue. Please retry below or contact{" "}
        <strong className="text-obsidian">{BRAND.supportEmail}</strong> if the
        problem persists.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button size="md" onClick={reset}>
          <RefreshCw className="h-4 w-4" />
          <span>Try Again</span>
        </Button>
        <Link href="/">
          <Button variant="secondary" size="md">
            Return Home
          </Button>
        </Link>
      </div>
    </section>
  );
}
