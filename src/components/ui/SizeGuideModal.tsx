"use client";

import React, { useState } from "react";
import { Ruler } from "lucide-react";
import { Modal } from "./Modal";
import { SIZE_GUIDES, cmToInches, type SizeGuideKey } from "@/lib/size-guides";
import { cn } from "@/lib/cn";

export function SizeGuideModal({
  open,
  onClose,
  guideKey = "HOODIE",
  modelInfo,
}: {
  open: boolean;
  onClose: () => void;
  guideKey?: SizeGuideKey;
  modelInfo?: string | null;
}) {
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const spec = SIZE_GUIDES[guideKey] ?? SIZE_GUIDES.HOODIE;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Size & Fit Guide"
      subtitle={spec.title}
    >
      <div className="space-y-6">
        {/* Unit toggle + Model reference */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-stone px-4 py-3 border border-border">
          <div className="flex items-center gap-2 text-xs text-slate">
            <Ruler className="h-3.5 w-3.5 text-obsidian" />
            <span>
              {modelInfo ??
                'Model is 184 cm / 6\'0" (74 kg) wearing size L for an architectural boxy drape.'}
            </span>
          </div>
          <div className="inline-flex border border-border bg-white p-0.5">
            {(["cm", "in"] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={cn(
                  "px-3 py-1 text-[11px] font-medium uppercase tracking-widest transition-colors cursor-pointer",
                  unit === u
                    ? "bg-obsidian text-white"
                    : "text-slate hover:text-obsidian"
                )}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        {/* Fit Scale Visual */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-slate">
            <span>Slim</span>
            <span className="font-medium text-obsidian">True to Size</span>
            <span>Oversized</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {[1, 2, 3, 4, 5].map((step) => (
              <div
                key={step}
                className={cn(
                  "h-1.5 transition-colors",
                  step === spec.fitScale ? "bg-obsidian" : "bg-border"
                )}
              />
            ))}
          </div>
          <p className="text-xs leading-relaxed text-slate">{spec.fitNote}</p>
        </div>

        {/* Garment Measurement Table */}
        <div className="overflow-x-auto border border-border">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone border-b border-border text-[10px] uppercase tracking-[0.14em] text-slate">
              <tr>
                <th className="px-4 py-3 font-medium text-obsidian">Size</th>
                {spec.columns.map((col) => (
                  <th key={col.key} className="px-4 py-3 font-medium">
                    {col.label} ({unit})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border tabular-price">
              {spec.rows.map((row) => (
                <tr key={row.size} className="hover:bg-stone/50">
                  <td className="px-4 py-3 font-semibold text-obsidian">
                    {row.size.replace("_", " ")}
                  </td>
                  {spec.columns.map((col) => {
                    const val = row[col.key];
                    if (typeof val !== "number") {
                      return (
                        <td key={col.key} className="px-4 py-3 text-slate">
                          —
                        </td>
                      );
                    }
                    return (
                      <td key={col.key} className="px-4 py-3 text-obsidian">
                        {unit === "cm" ? `${val} cm` : `${cmToInches(val)}"`}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-[11px] text-slate">
          Garment measurements are taken flat. Due to heavyweight pre-shrunk
          garment dyeing, allow a tolerance of ±1.0 cm.
        </p>
      </div>
    </Modal>
  );
}
