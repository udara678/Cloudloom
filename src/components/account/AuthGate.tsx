"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Lock, Shield, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export function AuthGate({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" ? { email, password } : { name, email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Authentication failed.");
        setLoading(false);
        return;
      }

      if (redirectTo && redirectTo.startsWith("/")) {
        router.push(redirectTo);
      } else if (data.user?.role === "ADMIN") {
        router.push("/admin");
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] bg-stone/40 py-14 sm:py-20">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <div className="border border-border bg-canvas p-7 sm:p-9 space-y-6">
          <div className="space-y-1.5 text-center">
            <p className="editorial-label text-slate">CLOUDLOOM Identity</p>
            <h1 className="font-display text-2xl font-semibold tracking-tight">
              {mode === "login" ? "Sign In to Your Account" : "Create Account"}
            </h1>
            <p className="text-xs text-slate">
              Access your Drop 01 orders, saved shipping addresses, and
              wishlist.
            </p>
          </div>

          {redirectTo === "/admin" && (
            <div className="flex items-center gap-2 border border-obsidian bg-stone px-3.5 py-2.5 text-xs text-obsidian">
              <Shield className="h-4 w-4 shrink-0" />
              <span>Sign in with an Admin account to access Studio OMS.</span>
            </div>
          )}

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 border border-border bg-stone p-0.5">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={cn(
                "py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer",
                mode === "login"
                  ? "bg-obsidian text-white"
                  : "text-slate hover:text-obsidian"
              )}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={cn(
                "py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer",
                mode === "register"
                  ? "bg-obsidian text-white"
                  : "text-slate hover:text-obsidian"
              )}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Perera"
                  className="min-h-[44px] w-full border border-border bg-canvas px-3.5 text-sm focus:border-obsidian focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-h-[44px] w-full border border-border bg-canvas px-3.5 text-sm focus:border-obsidian focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="min-h-[44px] w-full border border-border bg-canvas px-3.5 text-sm focus:border-obsidian focus:outline-none"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 border border-crimson/30 bg-crimson-soft px-3.5 py-2.5 text-xs text-crimson">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button type="submit" fullWidth size="lg" loading={loading}>
              {mode === "login" ? (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  <span>Sign In</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Create Account</span>
                </>
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
