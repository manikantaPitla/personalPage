export type AssetKind = "image" | "pdf";

export interface AssetKindConfig {
  /** Value for the file input's `accept` attribute. */
  accept: string;
  /** Value for MediaPickerModal's `accept` prop. */
  pickerAccept: "image" | "pdf";
  /** Singular noun used in messages, e.g. "image". */
  noun: string;
  /** Format hint shown in the empty state. */
  formats: string;
  isValid: (file: File) => boolean;
  invalidMessage: string;
}

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export const ASSET_KINDS: Record<AssetKind, AssetKindConfig> = {
  image: {
    accept: "image/*",
    pickerAccept: "image",
    noun: "image",
    formats: "PNG, JPG, WEBP or SVG, up to 10 MB",
    isValid: (file) => file.type.startsWith("image/"),
    invalidMessage: "Please select a valid image file (PNG, JPG, WEBP, SVG).",
  },
  pdf: {
    accept: ".pdf,application/pdf",
    pickerAccept: "pdf",
    noun: "PDF",
    formats: "PDF, up to 10 MB",
    isValid: (file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"),
    invalidMessage: "Please select a valid PDF document.",
  },
};

/** Readable file name from an asset URL. */
export const assetFileName = (url: string, fallback: string): string => {
  const last = url.split("?")[0].split("/").pop();
  if (!last) return fallback;
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
};
