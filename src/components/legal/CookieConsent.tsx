"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Cookie, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/cn";

export interface CookieConsentState {
  essential: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
}

const CONSENT_STORAGE_KEY = "cloudloom_cookie_consent_v1";
export const OPEN_COOKIE_EVENT = "cloudloom:open-cookie-settings";

declare global {
  interface Window {
    __CLOUDLOOM_CONSENT__?: CookieConsentState;
  }
}

export function openCookiePreferencesModal() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_COOKIE_EVENT));
  }
}

export function CookieConsentManager() {
  const [bannerVisible, setBannerVisible] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CookieConsentState;
        setAnalytics(Boolean(parsed.analytics));
        setMarketing(Boolean(parsed.marketing));
        window.__CLOUDLOOM_CONSENT__ = parsed;
      } else {
        // Show non-intrusive consent banner after initial paint
        const timer = setTimeout(() => setBannerVisible(true), 600);
        return () => clearTimeout(timer);
      }
    } catch {
      setBannerVisible(true);
    }
  }, []);

  useEffect(() => {
    const handler = () => setModalOpen(true);
    window.addEventListener(OPEN_COOKIE_EVENT, handler);
    return () => window.removeEventListener(OPEN_COOKIE_EVENT, handler);
  }, []);

  const persistConsent = (nextAnalytics: boolean, nextMarketing: boolean) => {
    const state: CookieConsentState = {
      essential: true,
      analytics: nextAnalytics,
      marketing: nextMarketing,
      updatedAt: new Date().toISOString(),
    };
    setAnalytics(nextAnalytics);
    setMarketing(nextMarketing);
    setBannerVisible(false);
    setModalOpen(false);

    try {
      window.__CLOUDLOOM_CONSENT__ = state;
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state));
      document.cookie = `cloudloom_consent=${encodeURIComponent(
        JSON.stringify({ a: nextAnalytics ? 1 : 0, m: nextMarketing ? 1 : 0 })
      )}; path=/; max-age=31536000; samesite=lax`;
    } catch {
      // ignore restricted storage modes
    }
  };

  return (
    <>
      {/* Bottom Consent Bar (First Visit Only) */}
      <AnimatePresence>
        {bannerVisible && !modalOpen && (
          <motion.aside
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.24 }}
            aria-label="Cookie consent banner"
            className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-4xl border border-obsidian bg-canvas p-5 shadow-2xl sm:p-6"
          >
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div className="space-y-1.5">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-obsidian">
                  <Cookie className="h-3.5 w-3.5" />
                  <span>Privacy & Cookie Preferences</span>
                </p>
                <p className="max-w-2xl text-xs leading-relaxed text-slate">
                  We use strictly necessary cookies to operate your shopping bag,
                  currency preference, and secure checkout. Optional analytics
                  and marketing cookies remain blocked until you opt in.{" "}
                  <Link
                    href="/cookie-policy"
                    className="text-obsidian underline underline-offset-2"
                  >
                    Read Cookie Policy
                  </Link>
                  .
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 border border-border bg-stone px-3.5 text-[10px] font-semibold uppercase tracking-[0.13em] text-obsidian hover:border-obsidian transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="h-3 w-3" />
                  <span>Customize</span>
                </button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => persistConsent(false, false)}
                >
                  Essential Only
                </Button>
                <Button size="sm" onClick={() => persistConsent(true, true)}>
                  Accept All
                </Button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Granular Cookie Preferences Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Cookie & Privacy Preferences"
        subtitle="GDPR, CCPA & Sri Lanka PDPA Compliant Consent Controls"
      >
        <div className="space-y-5">
          <p className="text-xs leading-relaxed text-slate">
            Manage how CLOUDLOOM uses cookies and local storage on your device.
            Non-essential tracking scripts (GA4, PostHog, Meta Pixel) are never
            loaded unless explicitly enabled below.
          </p>

          <div className="divide-y divide-border border border-border">
            {/* Strictly Necessary */}
            <div className="flex items-start justify-between gap-4 p-4 bg-stone/40">
              <div className="space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-obsidian">
                  <ShieldCheck className="h-3.5 w-3.5 text-moss" />
                  <span>Strictly Necessary Cookies</span>
                </p>
                <p className="text-[11px] leading-relaxed text-slate">
                  Required for shopping bag persistence, USD/LKR region choice,
                  CSRF/session authentication, and Stripe/PayHere checkout
                  security. Cannot be disabled.
                </p>
              </div>
              <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                Always On
              </span>
            </div>

            {/* Analytics */}
            <div className="flex items-start justify-between gap-4 p-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-obsidian">
                  Performance & Analytics Cookies
                </p>
                <p className="text-[11px] leading-relaxed text-slate">
                  Helps us understand page speed, popular garment fits, and
                  collection filter usage anonymously (Google Analytics 4 /
                  PostHog).
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={analytics}
                aria-label="Toggle analytics cookies"
                onClick={() => setAnalytics((v) => !v)}
                className={cn(
                  "relative inline-flex h-6 w-11 shrink-0 items-center transition-colors cursor-pointer",
                  analytics ? "bg-obsidian" : "bg-border"
                )}
              >
                <span
                  className={cn(
                    "inline-block h-4 w-4 transform bg-white transition-transform",
                    analytics ? "translate-x-6" : "translate-x-1"
                  )}
                />
              </button>
            </div>

            {/* Marketing */}
            <div className="flex items-start justify-between gap-4 p-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-obsidian">
                  Marketing & Attribution Cookies
                </p>
                <p className="text-[11px] leading-relaxed text-slate">
                  Used to measure Drop 01 lookbook campaigns across Instagram
                  and TikTok and avoid showing repetitive ads.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={marketing}
                aria-label="Toggle marketing cookies"
                onClick={() => setMarketing((v) => !v)}
                className={cn(
                  "relative inline-flex h-6 w-11 shrink-0 items-center transition-colors cursor-pointer",
                  marketing ? "bg-obsidian" : "bg-border"
                )}
              >
                <span
                  className={cn(
                    "inline-block h-4 w-4 transform bg-white transition-transform",
                    marketing ? "translate-x-6" : "translate-x-1"
                  )}
                />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2.5 pt-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => persistConsent(false, false)}
            >
              Reject Optional
            </Button>
            <Button
              variant="subtle"
              size="sm"
              onClick={() => persistConsent(analytics, marketing)}
            >
              Save My Choices
            </Button>
            <Button size="sm" onClick={() => persistConsent(true, true)}>
              Accept All
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export function CookiePreferencesTrigger({
  className,
  children = "Cookie Preferences",
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={openCookiePreferencesModal}
      className={cn("cursor-pointer", className)}
    >
      {children}
    </button>
  );
}
