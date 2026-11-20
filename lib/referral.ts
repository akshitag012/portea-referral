// Referral code helpers shared by middleware, pages and the API route.
// Referral code = the referrer's Portea Patient ID (SPEC section 2).

export const REF_COOKIE = "portea_ref";
export const REF_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
export const UTM_COOKIE = "portea_utm";
export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;

const CODE_RE = /^[A-Za-z0-9_-]{3,32}$/;

/** Returns the normalised (upper case) code, or null if the value is missing or malformed. */
export function normaliseCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const v = decodeURIComponent(raw).trim();
  return CODE_RE.test(v) ? v.toUpperCase() : null;
}

export type Utm = Partial<Record<(typeof UTM_KEYS)[number], string>>;

export function pickUtm(params: URLSearchParams): Utm {
  const out: Utm = {};
  for (const k of UTM_KEYS) {
    const v = params.get(k);
    if (v) out[k] = v.slice(0, 100);
  }
  return out;
}
