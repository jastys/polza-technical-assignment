export type Company = {
  id: string;
  name: string;
  category: string;
  city: string;
  address: string;
  rating: number | null;
  reviews_count: number;
  site: string | null;
  phone: string | null;
};

type RawCompany = Record<string, unknown>;

const requiredText = ["id", "name", "category", "city", "address"] as const;

function nullableText(value: unknown): string | null {
  if (value === null || value === undefined || String(value).trim() === "") return null;
  return String(value).trim();
}

export function parseCompany(raw: RawCompany): { company?: Company; reason?: string } {
  for (const field of requiredText) {
    if (!nullableText(raw[field])) return { reason: `missing required field: ${field}` };
  }

  const rawRating = nullableText(raw.rating);
  const normalizedRating = rawRating?.replace(",", ".") ?? null;
  let rating: number | null = null;
  if (normalizedRating !== null) {
    const parsedRating = Number(normalizedRating);
    if (!Number.isFinite(parsedRating) || parsedRating < 0 || parsedRating > 5) {
      return { reason: `invalid rating: ${raw.rating}` };
    }
    rating = parsedRating;
  }

  const rawReviews = nullableText(raw.reviews_count);
  if (rawReviews === null) return { reason: "missing required field: reviews_count" };

  const reviews = Number(rawReviews);
  if (!Number.isInteger(reviews) || reviews < 0) {
    return { reason: `invalid reviews_count: ${raw.reviews_count}` };
  }

  return {
    company: {
      id: String(raw.id).trim(),
      name: String(raw.name).trim(),
      category: String(raw.category).trim(),
      city: String(raw.city).trim(),
      address: String(raw.address).trim(),
      rating,
      reviews_count: reviews,
      site: nullableText(raw.site),
      phone: nullableText(raw.phone)
    }
  };
}
