import "server-only";

import type { Category, MediaAsset } from "@/server/db/schema";
import type { Locale } from "@/i18n/config";
import type { CategoryDTO, Media } from "@/lib/types";

export function toMedia(row: MediaAsset | null | undefined): Media | null {
  if (!row) return null;
  return {
    id: row.id,
    kind: row.kind,
    url: row.url,
    posterUrl: row.posterUrl,
    width: row.width,
    height: row.height,
    durationSeconds: row.durationSeconds,
    alt: row.alt,
    format: row.format,
    bytes: row.bytes,
    originalFilename: row.originalFilename,
  };
}

export function toCategory(row: Category | null | undefined, locale: Locale = "en"): CategoryDTO | null {
  if (!row) return null;
  const name = locale === "fr" && row.nameFr.trim() ? row.nameFr : row.name;
  return { id: row.id, name, slug: row.slug };
}
