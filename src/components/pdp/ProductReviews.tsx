"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, MessageSquarePlus, Star } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { ProductReviewDTO } from "@/lib/catalog";
import { cn } from "@/lib/cn";

const FIT_LABELS: Record<ProductReviewDTO["fitFeedback"], string> = {
  RUNS_SMALL: "Runs Small",
  TRUE_TO_SIZE: "True to Size",
  RUNS_LARGE: "Runs Large",
};

export function ProductReviews({
  productId,
  productName,
  initialReviews,
}: {
  productId: string;
  productName: string;
  initialReviews: ProductReviewDTO[];
}) {
  const [reviews, setReviews] = useState<ProductReviewDTO[]>(initialReviews);
  const [formOpen, setFormOpen] = useState(false);

  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [fitFeedback, setFitFeedback] =
    useState<ProductReviewDTO["fitFeedback"]>("TRUE_TO_SIZE");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedNotice, setSubmittedNotice] = useState("");

  const stats = useMemo(() => {
    const count = reviews.length;
    if (count === 0) {
      return {
        count: 0,
        average: 5.0,
        fitScorePercent: 50,
        trueToSizePercent: 100,
        distribution: [5, 4, 3, 2, 1].map((stars) => ({ stars, count: 0, pct: 0 })),
      };
    }

    const average = Number(
      (reviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1)
    );

    const fitScoreSum = reviews.reduce((sum, r) => {
      if (r.fitFeedback === "RUNS_SMALL") return sum + 0;
      if (r.fitFeedback === "RUNS_LARGE") return sum + 100;
      return sum + 50;
    }, 0);
    const fitScorePercent = Math.round(fitScoreSum / count);
    const trueToSizeCount = reviews.filter(
      (r) => r.fitFeedback === "TRUE_TO_SIZE"
    ).length;
    const trueToSizePercent = Math.round((trueToSizeCount / count) * 100);

    const distribution = [5, 4, 3, 2, 1].map((stars) => {
      const c = reviews.filter((r) => r.rating === stars).length;
      return { stars, count: c, pct: Math.round((c / count) * 100) };
    });

    return { count, average, fitScorePercent, trueToSizePercent, distribution };
  }, [reviews]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSubmittedNotice("");

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          authorName,
          rating,
          fitFeedback,
          title,
          body,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to submit review.");
        return;
      }
      setReviews((prev) => [data.review, ...prev]);
      setAuthorName("");
      setTitle("");
      setBody("");
      setRating(5);
      setFitFeedback("TRUE_TO_SIZE");
      setFormOpen(false);
      setSubmittedNotice("Thank you — your fit review is now live.");
    } catch {
      setError("Network error while submitting review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="reviews"
      className="border-t border-border bg-stone/50 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="editorial-label text-slate">
              Customer Feedback & Fit Consensus
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Verified Reviews ({stats.count})
            </h2>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setFormOpen((v) => !v)}
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            <span>{formOpen ? "Close Review Form" : "Write a Review"}</span>
          </Button>
        </div>

        {/* Summary Dashboard: Overall Rating + Fit Meter */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Star Summary */}
          <div className="border border-border bg-canvas p-6 lg:col-span-5">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-4xl font-semibold tabular-price">
                {stats.average.toFixed(1)}
              </span>
              <div className="space-y-1">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={cn(
                        "h-4 w-4",
                        s <= Math.round(stats.average)
                          ? "fill-obsidian text-obsidian"
                          : "text-border"
                      )}
                    />
                  ))}
                </div>
                <p className="text-xs text-slate">
                  Based on {stats.count}{" "}
                  {stats.count === 1 ? "review" : "reviews"}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              {stats.distribution.map((row) => (
                <div
                  key={row.stars}
                  className="flex items-center gap-3 text-xs"
                >
                  <span className="w-10 font-mono text-slate">
                    {row.stars} ★
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden bg-stone">
                    <div
                      className="h-full bg-obsidian"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="w-7 text-right font-mono text-[11px] text-slate">
                    {row.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Aggregated Fit Scale */}
          <div className="flex flex-col justify-between border border-border bg-canvas p-6 lg:col-span-7">
            <div>
              <p className="editorial-label text-slate">
                How Does {productName} Fit?
              </p>
              <p className="mt-2 font-display text-lg font-medium text-obsidian">
                {stats.count > 0
                  ? `${stats.trueToSizePercent}% of reviewers say this garment fits True to Size`
                  : "Engineered true to CLOUDLOOM's boxy architectural cut"}
              </p>
              <p className="mt-1 text-xs text-slate">
                Aggregated from customer fit ratings across International and
                Sri Lanka deliveries.
              </p>
            </div>

            <div className="mt-8 space-y-2.5">
              <div className="relative h-2 bg-stone border border-border">
                <span
                  aria-label="Average fit marker"
                  style={{ left: `${stats.fitScorePercent}%` }}
                  className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 border-2 border-white bg-obsidian shadow-sm"
                />
              </div>
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-slate">
                <span>Runs Small</span>
                <span className="font-semibold text-obsidian">True to Size</span>
                <span>Runs Large</span>
              </div>
            </div>
          </div>
        </div>

        {/* Success banner */}
        {submittedNotice && (
          <div className="mt-6 flex items-center gap-2 border border-moss/30 bg-moss-soft px-4 py-3 text-xs font-medium text-moss">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{submittedNotice}</span>
          </div>
        )}

        {/* Collapsible Write Review Form */}
        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="mt-6 border border-obsidian bg-canvas p-6 space-y-5"
          >
            <h3 className="font-display text-sm font-semibold uppercase tracking-[0.14em]">
              Submit Your Fit Review
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="e.g. Kavindu S."
                  className="min-h-[42px] w-full border border-border bg-canvas px-3.5 text-sm focus:border-obsidian focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                  Star Rating
                </label>
                <div className="flex items-center gap-1.5 pt-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRating(s)}
                      aria-label={`Rate ${s} out of 5`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={cn(
                          "h-6 w-6 transition-colors",
                          s <= rating
                            ? "fill-obsidian text-obsidian"
                            : "text-border hover:text-slate"
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                How did it fit?
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["RUNS_SMALL", "TRUE_TO_SIZE", "RUNS_LARGE"] as const).map(
                  (opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setFitFeedback(opt)}
                      className={cn(
                        "min-h-[40px] border text-xs font-medium transition-colors cursor-pointer",
                        fitFeedback === opt
                          ? "border-obsidian bg-obsidian text-white"
                          : "border-border bg-stone text-obsidian hover:border-obsidian"
                      )}
                    >
                      {FIT_LABELS[opt]}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                Headline
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Heavyweight structure holds up after washing"
                className="min-h-[42px] w-full border border-border bg-canvas px-3.5 text-sm focus:border-obsidian focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                Review Details
              </label>
              <textarea
                rows={3}
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Share fabric weight, drape, height/size worn, or delivery experience..."
                className="w-full border border-border bg-canvas p-3.5 text-sm focus:border-obsidian focus:outline-none"
              />
            </div>

            {error && <p className="text-xs text-crimson">{error}</p>}

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setFormOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="md" loading={submitting}>
                Publish Review
              </Button>
            </div>
          </form>
        )}

        {/* Review Cards */}
        <div className="mt-8 space-y-4">
          {reviews.length === 0 ? (
            <div className="border border-border bg-canvas p-8 text-center">
              <p className="font-display text-sm font-medium">
                Be the first to review {productName}
              </p>
              <p className="mt-1 text-xs text-slate">
                Help other shoppers choose their ideal fit and silhouette.
              </p>
            </div>
          ) : (
            reviews.map((review) => (
              <article
                key={review.id}
                className="border border-border bg-canvas p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={cn(
                            "h-3.5 w-3.5",
                            s <= review.rating
                              ? "fill-obsidian text-obsidian"
                              : "text-border"
                          )}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-obsidian">
                      {review.authorName}
                    </span>
                    {review.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1 bg-moss-soft px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-moss">
                        <CheckCircle2 className="h-3 w-3" />
                        Verified Buyer
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-slate">
                    <span className="border border-border bg-stone px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-obsidian">
                      Fit: {FIT_LABELS[review.fitFeedback]}
                    </span>
                    <time dateTime={review.createdAt}>
                      {new Date(review.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </time>
                  </div>
                </div>

                <h4 className="mt-3 font-display text-sm font-semibold text-obsidian">
                  {review.title}
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate">
                  {review.body}
                </p>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
