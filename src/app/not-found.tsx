import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center">
      <p className="editorial-label text-slate">404 — Archive Missing</p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        This page isn&apos;t in the current drop.
      </h1>
      <p className="mt-3 max-w-md text-sm text-slate">
        The garment or collection you requested may have moved or sold out from
        our studio archive.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/collections">
          <Button size="md">
            Shop Drop 01
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <Link href="/">
          <Button variant="secondary" size="md">
            Return Home
          </Button>
        </Link>
      </div>
    </section>
  );
}
