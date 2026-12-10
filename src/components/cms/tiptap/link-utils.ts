const KEEP_AS_IS = ["http://", "https://", "mailto:", "#", "/"];

/** Adds https:// to bare domains; leaves absolute URLs, mailto links and anchors alone. */
export function normalizeLinkUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";
  return KEEP_AS_IS.some((prefix) => trimmed.startsWith(prefix)) ? trimmed : `https://${trimmed}`;
}
