// ENGINEERING TODO: everything in this file is a stub. Wire it to Portea systems.
// See ENGINEERING.md, action items 1 and 2.

import type { LeadInput } from "./validation";
import type { Utm } from "./referral";

export type RefStatus = "valid" | "unknown" | "none";

export type LeadRecord = LeadInput & {
  phoneE164: string; // +91XXXXXXXXXX
  ref: string | null;
  refStatus: RefStatus;
  referrerPatientId: string | null;
  source: "patient_referral";
  subSource: "referral_link" | "referral_page_no_code";
  utm: Utm;
  pageUrl: string | null;
  userAgent: string | null;
  createdAt: string; // ISO
};

/**
 * TODO(eng): look the code up in the patient master.
 * Return true if a patient with this Portea Patient ID exists.
 * A missing or unknown code must never block the lead.
 */
export async function patientExists(patientId: string): Promise<boolean> {
  void patientId;
  return true; // stub: treat every well formed code as valid until wired
}

/**
 * TODO(eng): write the lead to the CRM and push it to the B2C sales queue.
 * Requirements (SPEC section 5):
 *  - Same phone within 7 days: update the existing lead, keep the FIRST referrer.
 *  - Lead source "patient_referral", sub source as given.
 *  - Target first call back within 30 minutes in working hours.
 * Return the CRM lead id.
 */
export async function saveLead(lead: LeadRecord): Promise<{ leadId: string }> {
  // eslint-disable-next-line no-console
  console.info("[referral-lead] STUB saveLead", JSON.stringify(lead));
  return { leadId: `stub_${Date.now().toString(36)}` };
}
