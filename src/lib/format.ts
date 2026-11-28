export function shortenAddress(
  value?: string | null,
  head = 4,
  tail = 4
): string {
  if (!value) return "";
  if (value.length <= head + tail + 1) return value;
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}

/** Nom partiel pour la page publique : initiale et nom. */
export function partialPersonName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return name.trim();
  return `${parts[0][0]}. ${parts[parts.length - 1]}`;
}

export function readingMinutes(words: number): number {
  return Math.max(3, Math.round(words / 200));
}
