// Shared by the form (client) and the API route (server) so the rules never drift (SPEC section 4).
import { SERVICES, ServiceValue, copy } from "../content/referral";

export type LeadInput = {
  name: string;
  phone: string; // 10 digits, no prefix
  city: string;
  service: ServiceValue;
};

export type FieldErrors = Partial<Record<keyof LeadInput, string>>;

const PHONE_RE = /^[6-9]\d{9}$/;
const SERVICE_VALUES = SERVICES.map((s) => s.value) as string[];

export function cleanPhone(raw: string): string {
  let digits = (raw || "").replace(/\D/g, "");
  // Accept people pasting +91 or a leading 0
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

export function validateLead(raw: Partial<Record<keyof LeadInput, unknown>>): { data?: LeadInput; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const name = String(raw.name ?? "").trim().replace(/\s+/g, " ");
  const phone = cleanPhone(String(raw.phone ?? ""));
  const city = String(raw.city ?? "").trim().replace(/\s+/g, " ");
  const service = String(raw.service ?? "nursing");

  if (name.length < 2 || name.length > 80) errors.name = copy.form.errors.name;
  if (!PHONE_RE.test(phone)) errors.phone = copy.form.errors.phone;
  if (city.length < 2 || city.length > 60) errors.city = copy.form.errors.city;
  if (!SERVICE_VALUES.includes(service)) errors.service = "Please choose a service.";

  if (Object.keys(errors).length) return { errors };
  return { data: { name, phone, city, service: service as ServiceValue }, errors };
}
