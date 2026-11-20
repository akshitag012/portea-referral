import { cookies } from "next/headers";
import { REF_COOKIE, normaliseCode } from "./referral";

/** First touch: an existing cookie wins, then the path code, then ?ref=. */
export function resolveRef(pathCode: string | null, queryRef: string | string[] | undefined): string | null {
  const fromCookie = normaliseCode(cookies().get(REF_COOKIE)?.value);
  const q = Array.isArray(queryRef) ? queryRef[0] : queryRef;
  return fromCookie ?? normaliseCode(pathCode) ?? normaliseCode(q ?? null);
}
