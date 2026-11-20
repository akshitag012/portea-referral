"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { PHONE_DISPLAY, SERVICES, ServiceValue, copy } from "../content/referral";
import { FieldErrors, LeadInput, cleanPhone, validateLead } from "../lib/validation";
import { track } from "../lib/analytics";
import { UTM_KEYS } from "../lib/referral";
import { CallLink } from "./CallLink";
import { PhoneIcon, TickIcon } from "./Icons";

export const SELECT_SERVICE_EVENT = "portea:select-service";

type Status = "idle" | "submitting" | "success" | "error";

const empty = { name: "", phone: "", city: "", service: "nursing" as ServiceValue };

export function LeadForm({ refCode }: { refCode: string | null }) {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [triedSubmit, setTriedSubmit] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [done, setDone] = useState<LeadInput | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const started = useRef(false);
  const cardRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Service cards elsewhere on the page preselect a service and bring the user here.
  useEffect(() => {
    const onSelect = (e: Event) => {
      const service = (e as CustomEvent<ServiceValue>).detail;
      setValues((v) => ({ ...v, service }));
      setStatus("idle");
      setDone(null);
      cardRef.current?.scrollIntoView({ block: "start" });
      setTimeout(() => (document.getElementById("name") as HTMLInputElement | null)?.focus({ preventScroll: true }), 300);
    };
    window.addEventListener(SELECT_SERVICE_EVENT, onSelect);
    return () => window.removeEventListener(SELECT_SERVICE_EVENT, onSelect);
  }, []);

  function update<K extends keyof typeof empty>(key: K, value: (typeof empty)[K]) {
    const next = { ...values, [key]: value };
    setValues(next);
    if (triedSubmit) setErrors(validateLead(next).errors);
  }

  function onFocus() {
    if (!started.current) {
      started.current = true;
      track("referral_form_start");
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === "submitting") return;
    setTriedSubmit(true);
    const { data, errors: errs } = validateLead(values);
    setErrors(errs);
    if (!data) {
      const first = (["name", "phone", "city"] as const).find((k) => errs[k]);
      if (first) (formRef.current?.querySelector(`#${first}`) as HTMLInputElement | null)?.focus();
      return;
    }
    track("referral_form_submit", { service: data.service });
    setStatus("submitting");

    const params = new URLSearchParams(window.location.search);

    try {
      const res = await fetch("/api/referral-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, ref: refCode, utm: Object.fromEntries(UTM_KEYS.map((k) => [k, params.get(k)])), page_url: window.location.href, website: honeypot }),
      });
      if (res.status === 201) {
        track("referral_form_success", { service: data.service });
        setDone(data);
        setStatus("success");
        requestAnimationFrame(() => cardRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
        return;
      }
      if (res.status === 422) {
        const json = await res.json().catch(() => ({}));
        setErrors(json.errors || {});
        setStatus("idle");
        track("referral_form_error", { status: 422 });
        return;
      }
      throw new Error(String(res.status));
    } catch (err) {
      track("referral_form_error", { status: err instanceof Error ? err.message : "network" });
      setStatus("error");
    }
  }

  const serviceLabel = (v: ServiceValue) => SERVICES.find((s) => s.value === v)?.label.toLowerCase() ?? v;

  return (
    <aside className="form-card" id="request" aria-labelledby="form-title" ref={cardRef}>
      {status !== "success" && (
        <div>
          <h2 id="form-title">{copy.form.title}</h2>
          <p className="sub">{copy.form.sub}</p>
          <form ref={formRef} onSubmit={onSubmit} onFocus={onFocus} noValidate>
            <div className="hp" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input id="website" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
            </div>

            <div className={`field${errors.name ? " invalid" : ""}`}>
              <label htmlFor="name">{copy.form.name}</label>
              <input id="name" name="name" autoComplete="name" placeholder={copy.form.namePlaceholder} value={values.name} maxLength={80} onChange={(e) => update("name", e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-err" : undefined} required />
              {errors.name && <span className="err" id="name-err">{errors.name}</span>}
            </div>

            <div className={`field${errors.phone ? " invalid" : ""}`}>
              <label htmlFor="phone">{copy.form.phone}</label>
              <div className="phone-wrap">
                <span aria-hidden="true">+91</span>
                <input id="phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={14} placeholder={copy.form.phonePlaceholder} value={values.phone} onChange={(e) => update("phone", e.target.value)} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-err" : undefined} required />
              </div>
              {errors.phone && <span className="err" id="phone-err">{errors.phone}</span>}
            </div>

            <div className="row-2">
              <div className={`field${errors.city ? " invalid" : ""}`}>
                <label htmlFor="city">{copy.form.city}</label>
                <input id="city" name="city" autoComplete="address-level2" placeholder={copy.form.cityPlaceholder} value={values.city} maxLength={60} onChange={(e) => update("city", e.target.value)} aria-invalid={!!errors.city} aria-describedby={errors.city ? "city-err" : undefined} required />
                {errors.city && <span className="err" id="city-err">{errors.city}</span>}
              </div>
              <div className="field">
                <label htmlFor="service">{copy.form.service}</label>
                <select id="service" name="service" value={values.service} onChange={(e) => update("service", e.target.value as ServiceValue)}>
                  {SERVICES.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {status === "error" && (
              <p className="form-banner" role="alert">
                {copy.form.failure} <CallLink placement="error_banner">{PHONE_DISPLAY}</CallLink>.
              </p>
            )}

            <button className="btn btn-primary" type="submit" disabled={status === "submitting"}>
              {status === "submitting" ? copy.form.submitting : copy.form.submit}
            </button>
            <p className="consent">{copy.form.consent}</p>
          </form>
          <div className="or">
            <p>{copy.form.orCall}</p>
            <CallLink placement="form_card" className="btn btn-ghost">
              <PhoneIcon />
              {copy.form.callButton}
            </CallLink>
            <p className="number">{copy.form.tellThem}</p>
          </div>
        </div>
      )}

      {status === "success" && done && (
        <div className="success" role="status">
          <div className="tick"><TickIcon /></div>
          <h3>{copy.form.successTitle(done.name.split(" ")[0])}</h3>
          <p>{copy.form.successText(cleanPhone(done.phone), serviceLabel(done.service), done.city)}</p>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => {
              setStatus("idle");
              setTimeout(() => (document.getElementById("name") as HTMLInputElement | null)?.focus(), 0);
            }}
          >
            {copy.form.again}
          </button>
        </div>
      )}
    </aside>
  );
}
