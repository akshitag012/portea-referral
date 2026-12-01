import { NextRequest, NextResponse } from "next/server";
import { REF_COOKIE, REF_COOKIE_MAX_AGE, UTM_COOKIE, normaliseCode, pickUtm } from "./lib/referral";

// First touch attribution (SPEC section 2):
// refer.portea.com/patient/<code> or ?ref=<code> sets the portea_ref cookie for 30 days,
// unless the visitor already has one. UTMs are stored the same way.
export function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const segments = pathname.split("/").filter(Boolean);

  // Old style links: /<code> moves to /patient/<code>, and /patient alone goes home.
  // The query string (UTMs, ref) is kept.
  if (segments.length === 1) {
    const url = req.nextUrl.clone();
    url.pathname = segments[0] === "patient" ? "/" : `/patient/${segments[0]}`;
    return NextResponse.redirect(url, 308);
  }

  const fromPath = segments.length === 2 && segments[0] === "patient" ? normaliseCode(segments[1]) : null;
  const code = fromPath ?? normaliseCode(searchParams.get("ref"));

  const res = NextResponse.next();
  const cookieOpts = { maxAge: REF_COOKIE_MAX_AGE, sameSite: "lax" as const, secure: true, path: "/" };

  if (code && !req.cookies.get(REF_COOKIE)) {
    res.cookies.set(REF_COOKIE, code, { ...cookieOpts, httpOnly: false });
  }
  const utm = pickUtm(searchParams);
  if (Object.keys(utm).length && !req.cookies.get(UTM_COOKIE)) {
    res.cookies.set(UTM_COOKIE, JSON.stringify(utm), { ...cookieOpts, httpOnly: false });
  }
  return res;
}

export const config = {
  // Run on page routes only, not on API, Next internals or static files.
  matcher: ["/((?!api|_next|favicon.ico|portea-logo.svg|og-image.png|robots.txt|images/).*)"],
};
