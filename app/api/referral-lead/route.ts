import { NextRequest, NextResponse } from "next/server";
import { validateLead } from "../../../lib/validation";
import { REF_COOKIE, UTM_COOKIE, UTM_KEYS, Utm, normaliseCode } from "../../../lib/referral";
import { LIMITS, hit } from "../../../lib/rateLimit";
import { LeadRecord, RefStatus, patientExists, saveLead } from "../../../lib/crm";

export const dynamic = "force-dynamic";

function clientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  // Honeypot: bots fill every field. Pretend success so they don't retry.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ lead_id: "ok" }, { status: 201 });
  }

  const { data, errors } = validateLead(body);
  if (!data) return NextResponse.json({ errors }, { status: 422 });

  if (!hit(`ip:${clientIp(req)}`, LIMITS.ip.limit, LIMITS.ip.windowMs) || !hit(`phone:${data.phone}`, LIMITS.phone.limit, LIMITS.phone.windowMs)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  // First touch: the cookie set by middleware wins over the body value.
  const ref = normaliseCode(req.cookies.get(REF_COOKIE)?.value) ?? normaliseCode(typeof body.ref === "string" ? body.ref : null);
  let refStatus: RefStatus = "none";
  if (ref) refStatus = (await patientExists(ref)) ? "valid" : "unknown";

  const utm: Utm = {};
  const bodyUtm = (body.utm && typeof body.utm === "object" ? body.utm : {}) as Record<string, unknown>;
  let cookieUtm: Record<string, unknown> = {};
  try {
    cookieUtm = JSON.parse(req.cookies.get(UTM_COOKIE)?.value || "{}");
  } catch {
    /* ignore */
  }
  for (const k of UTM_KEYS) {
    const v = cookieUtm[k] ?? bodyUtm[k];
    if (typeof v === "string" && v) utm[k] = v.slice(0, 100);
  }

  const lead: LeadRecord = {
    ...data,
    phoneE164: `+91${data.phone}`,
    ref,
    refStatus,
    referrerPatientId: refStatus === "valid" ? ref : null,
    source: "patient_referral",
    subSource: ref ? "referral_link" : "referral_page_no_code",
    utm,
    pageUrl: typeof body.page_url === "string" ? body.page_url.slice(0, 500) : null,
    userAgent: req.headers.get("user-agent"),
    createdAt: new Date().toISOString(),
  };

  try {
    const { leadId } = await saveLead(lead);
    return NextResponse.json({ lead_id: leadId }, { status: 201 });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error("[referral-lead] saveLead failed", e);
    return NextResponse.json({ error: "save_failed" }, { status: 502 });
  }
}
