export type SizeGuideKey = "HOODIE" | "TEE" | "TROUSER" | "OUTERWEAR" | "ACCESSORY";

export interface SizeMeasurementRow {
  size: string;
  chestCm?: number;
  lengthCm?: number;
  shoulderCm?: number;
  sleeveCm?: number;
  waistCm?: number;
  inseamCm?: number;
  legOpeningCm?: number;
}

export interface SizeGuideSpec {
  key: SizeGuideKey;
  title: string;
  fitScale: 1 | 2 | 3 | 4 | 5; // 1 = Slim, 3 = True to Size, 5 = Oversized
  fitNote: string;
  columns: { key: keyof SizeMeasurementRow; label: string }[];
  rows: SizeMeasurementRow[];
}

export const SIZE_GUIDES: Record<SizeGuideKey, SizeGuideSpec> = {
  HOODIE: {
    key: "HOODIE",
    title: "Boxy Heavyweight Hoodie",
    fitScale: 4,
    fitNote:
      "Relaxed boxy drape with dropped shoulders and slightly cropped waist. Take your normal size for our intended silhouette, or size down for a cleaner fit.",
    columns: [
      { key: "chestCm", label: "Chest (Half)" },
      { key: "lengthCm", label: "Body Length" },
      { key: "shoulderCm", label: "Shoulder" },
      { key: "sleeveCm", label: "Sleeve" },
    ],
    rows: [
      { size: "XS", chestCm: 58, lengthCm: 64, shoulderCm: 55, sleeveCm: 57 },
      { size: "S", chestCm: 61, lengthCm: 66.5, shoulderCm: 57.5, sleeveCm: 58.5 },
      { size: "M", chestCm: 64, lengthCm: 69, shoulderCm: 60, sleeveCm: 60 },
      { size: "L", chestCm: 67, lengthCm: 71.5, shoulderCm: 62.5, sleeveCm: 61.5 },
      { size: "XL", chestCm: 70, lengthCm: 74, shoulderCm: 65, sleeveCm: 63 },
    ],
  },
  TEE: {
    key: "TEE",
    title: "280 GSM Heavyweight Boxy Tee",
    fitScale: 4,
    fitNote:
      "Architectural boxy cut with elbow-grazing sleeves and a structured 2.8cm high-density rib collar.",
    columns: [
      { key: "chestCm", label: "Chest (Half)" },
      { key: "lengthCm", label: "Body Length" },
      { key: "shoulderCm", label: "Shoulder" },
      { key: "sleeveCm", label: "Sleeve" },
    ],
    rows: [
      { size: "XS", chestCm: 54, lengthCm: 67, shoulderCm: 50, sleeveCm: 21 },
      { size: "S", chestCm: 57, lengthCm: 69.5, shoulderCm: 52.5, sleeveCm: 22 },
      { size: "M", chestCm: 60, lengthCm: 72, shoulderCm: 55, sleeveCm: 23 },
      { size: "L", chestCm: 63, lengthCm: 74.5, shoulderCm: 57.5, sleeveCm: 24 },
      { size: "XL", chestCm: 66, lengthCm: 77, shoulderCm: 60, sleeveCm: 25 },
    ],
  },
  TROUSER: {
    key: "TROUSER",
    title: "Relaxed Tailored & Cargo Trousers",
    fitScale: 3,
    fitNote:
      "True to waist with a wide architectural leg drape and internal drawcord adjustment.",
    columns: [
      { key: "waistCm", label: "Waist (Relaxed)" },
      { key: "inseamCm", label: "Inseam" },
      { key: "legOpeningCm", label: "Hem Opening" },
    ],
    rows: [
      { size: "XS", waistCm: 72, inseamCm: 75, legOpeningCm: 23 },
      { size: "S", waistCm: 77, inseamCm: 76.5, legOpeningCm: 24 },
      { size: "M", waistCm: 82, inseamCm: 78, legOpeningCm: 25 },
      { size: "L", waistCm: 87, inseamCm: 79.5, legOpeningCm: 26 },
      { size: "XL", waistCm: 92, inseamCm: 81, legOpeningCm: 27 },
    ],
  },
  OUTERWEAR: {
    key: "OUTERWEAR",
    title: "Cropped Architectural Outerwear",
    fitScale: 4,
    fitNote: "Engineered to layer effortlessly over 420 GSM hoodies.",
    columns: [
      { key: "chestCm", label: "Chest (Half)" },
      { key: "lengthCm", label: "Body Length" },
      { key: "shoulderCm", label: "Shoulder" },
      { key: "sleeveCm", label: "Sleeve" },
    ],
    rows: [
      { size: "S", chestCm: 60, lengthCm: 64, shoulderCm: 51, sleeveCm: 61 },
      { size: "M", chestCm: 63, lengthCm: 66, shoulderCm: 53, sleeveCm: 62.5 },
      { size: "L", chestCm: 66, lengthCm: 68, shoulderCm: 55, sleeveCm: 64 },
      { size: "XL", chestCm: 69, lengthCm: 70, shoulderCm: 57, sleeveCm: 65.5 },
    ],
  },
  ACCESSORY: {
    key: "ACCESSORY",
    title: "Objects & Accessories",
    fitScale: 3,
    fitNote: "One size engineered for daily utility.",
    columns: [
      { key: "chestCm", label: "Width" },
      { key: "lengthCm", label: "Height" },
    ],
    rows: [{ size: "ONE_SIZE", chestCm: 44, lengthCm: 38 }],
  },
};

export function cmToInches(cm: number): string {
  return (cm / 2.54).toFixed(1);
}
