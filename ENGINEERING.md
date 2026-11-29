# Portea Referral Landing Page: Engineering Handoff

20 Nov 2026 · From: Portea product · To: Engineering

## TL;DR

The front end for `refer.portea.com` is **built and tested** in this repo (Next.js 14, TypeScript). It matches the approved design pixel for pixel and passes 14 automated acceptance tests on both mobile and desktop (28 runs). What is left is backend wiring and launch: CRM, patient lookup, hosting and DNS, analytics, telephony checks and the voucher job. Those are the 10 action items below, in launch order.

Full product spec: `docs/SPEC.md`. Approved design: `docs/reference/index.html` and `docs/reference/screenshots/`.

---

## 1. What the page does

A referred person opens `refer.portea.com/patient/<PatientID>` (shared by an existing patient) and either:

1. **Requests a call back** with name, mobile, city and service, or
2. **Calls the referral line 080 6806 5286.**

The referrer's Patient ID travels with the lead so ops can issue a **₹300 Amazon gift voucher** to the referrer after the referee's first completed visit. The page never shows the code or the reward to the visitor.

## 2. What is built (done, tested)

| Area | Status | Where |
|---|---|---|
| Page UI, all 11 sections, mobile and desktop | Done, pixel match with reference at 390px and 1280px | `components/ReferralPage.tsx`, `app/globals.css` |
| Routes `/`, `/patient/<code>`, `/?ref=<code>`, old `/<code>` redirects to `/patient/<code>`, 404 for deeper paths | Done | `app/page.tsx`, `app/patient/[code]/page.tsx`, `middleware.ts`, `app/not-found.tsx` |
| First touch attribution: 30 day `portea_ref` cookie, UTM cookie | Done | `middleware.ts`, `lib/referral.ts`, `lib/resolveRef.ts` |
| Lead form: validation, errors, loading, success, failure banner, honeypot | Done | `components/LeadForm.tsx`, `lib/validation.ts` (shared client and server) |
| `POST /api/referral-lead`: validation, honeypot, rate limits, E.164 phone, source tagging, cookie wins over body for `ref` | Done, **CRM write is a stub** | `app/api/referral-lead/route.ts` |
| Call buttons (`tel:+918068065286`) in 5 placements, each tracked | Done | `components/CallLink.tsx` |
| Analytics: 7 events with `ref_present`, UTMs, placement | Done, needs GA4 id | `lib/analytics.ts`, `components/AnalyticsInit.tsx` |
| SEO: `noindex` meta + `X-Robots-Tag` header + `robots.txt` disallow, Open Graph image for WhatsApp previews | Done | `app/layout.tsx`, `next.config.mjs`, `app/robots.ts`, `public/og-image.png` |
| All copy in one file | Done | `content/referral.ts` |
| Official Portea logo (from portea.com) | Done | `public/portea-logo.svg` |
| Playwright tests for SPEC section 11 (API mocked) | 28 of 28 passing (mobile and desktop) | `tests/referral.spec.ts` |

### Run it

```bash
npm install
cp .env.example .env.local      # set NEXT_PUBLIC_GA_ID when you have it
npm run dev                     # http://localhost:3000/patient/PT1234567
npm run build && npm start      # production build
npx playwright install chromium && npm test
```

Node 18.18+ required. Next.js is pinned to 14.2.35 (patched for the 2025 middleware advisory); keep it on the latest 14.2.x or move to 15.

---

## 3. Engineering action items

Owner for every item: Engineering. Questions go to the Portea product team.

### 1. Wire the CRM (blocking)
File: `lib/crm.ts` → `saveLead()`. Today it logs the lead and returns a fake id.

* Decide the destination (current B2C lead system) and write the lead there.
* Fields to map: name, `phoneE164`, city, service, `ref`, `refStatus`, `referrerPatientId`, `source = patient_referral`, `subSource`, UTMs, `pageUrl`, `createdAt`.
* **Dedupe:** same phone within 7 days updates the existing lead and keeps the **first** referrer.
* Push to the B2C sales call back queue. Target: first call within **30 minutes** in working hours. Add an alert when a lead waits longer.
* On failure, throw. The API returns 502 and the page shows the "call us" fallback, so no lead is silently lost; also log to your error tracker.

**Done when:** a test submission on staging appears in the CRM queue with the right source and referrer, and a second submission from the same phone updates rather than duplicates.

### 2. Patient ID lookup
File: `lib/crm.ts` → `patientExists()`. Stub returns `true`.

* Check the code against the patient master. Unknown IDs must still save the lead, with `refStatus = "unknown"` for ops review.
* Codes are normalised to upper case and must match `[A-Za-z0-9_-]{3,32}`. If real Patient IDs use another format, tell product and update `lib/referral.ts`.

### 3. Hosting
* The app needs a **Node runtime** (middleware and an API route), so a static export will not work.
* Options: Vercel (zero config) or the existing AWS setup (Amplify, or a container on ECS behind the current load balancer). Pick whatever matches the NA recruitment portal deployment.
* Set env vars: `NEXT_PUBLIC_SITE_URL=https://refer.portea.com`, `NEXT_PUBLIC_GA_ID=<GA4 id>`.
* Make sure the platform forwards `x-forwarded-for` so the per IP rate limit works.

### 4. DNS and HTTPS for `refer.portea.com`
* Create the subdomain record pointing at the host from item 3 and issue a TLS certificate.
* The attribution cookie is `Secure`, so the site must be HTTPS only. Redirect HTTP to HTTPS.

### 5. Rate limit store
File: `lib/rateLimit.ts`. In memory today (5 per IP per 10 min, 3 per phone per day). If you run more than one instance, or redeploy often, move it to Redis or the platform KV store.

### 6. Analytics
* Create or reuse the GA4 property and set `NEXT_PUBLIC_GA_ID`. If portea.com uses GTM instead, load the container in `app/layout.tsx`; `track()` already pushes to `dataLayer` when `gtag` is absent.
* Mark `referral_form_success` and `referral_call_click` as conversions.
* Weekly funnel for product: page views → call clicks → form starts → form successes, split by `utm_source`.

### 7. Referral links for every patient
Product will send these links in the WhatsApp campaign, the day 60 NPS message and the survey thank you page.

* Link format: `https://refer.portea.com/patient/<PatientID>?utm_source=<source>&utm_medium=referral&utm_campaign=<campaign>`
* Expose the patient's link as a field the messaging tools can template (Verloop for WhatsApp, the NPS system).

| Channel | utm_source | utm_campaign |
|---|---|---|
| WhatsApp campaign to all patients | `whatsapp` | `patient_referral_launch` |
| Day 60 NPS message | `nps` | `nps_day60` |
| Survey thank you page (score 7 to 10) | `nps_thankyou` | `nps_thankyou` |
| Referral card and fridge magnet | `print` | `referral_kit` |

### 8. Telephony check on 080 6806 5286
* Confirm the DID routes to the B2C referral team in Cloudagent during working hours, with an after hours message or call back capture.
* Calls carry no Patient ID, so the agent script must ask **"Who referred you to Portea?"** and record the referrer's name or phone in the CRM. Ops matches it to a Patient ID.
* Tag calls on this DID as `source = patient_referral`, `subSource = phone` so they count in the funnel.

### 9. Voucher trigger (needed before the first payout)
Outside this page, but the program depends on it.

* When a lead with `referrerPatientId` completes its **first visit**, create a ₹300 Amazon gift voucher payout for that referrer (one per referred patient, first referrer only).
* Notify the referrer that their referral is in good hands and the voucher is on its way (copy is in the referral design canvas: "Referrer update and ₹300 reward").
* A daily job against the visit system is enough. The NA recruitment portal's placement detector job is a working pattern to copy.

### 10. Pre launch QA
* [ ] End to end on staging: submit form → lead in CRM queue → agent calls back.
* [ ] Paste a referral link into WhatsApp on Android and iPhone: preview shows the Portea image and "You have received the gift of care".
* [ ] Every call button opens the dialler with 080 6806 5286 on Android and iPhone.
* [ ] Lighthouse mobile on production URL: Performance 90+, Accessibility 95+, Best Practices 95+.
* [ ] `npm audit` clean of high or critical issues.
* [ ] GA4 DebugView shows all 7 events with `ref_present` and UTMs.
* [ ] `npm test` green in CI.

---

## 4. Things to know

* **Fonts** load from Google Fonts with a stylesheet link (Fraunces 600, Poppins 400/500/700). If you prefer self hosting, switch to `next/font/google` in `app/layout.tsx`; the CSS variables `--font-display` and `--font-body` stay the same.
* **Patient IDs in URLs.** The page shows nothing about the referrer, and the ID is only used for attribution. Someone who guesses another ID can only credit that patient, which does them no good. If Patient IDs are considered sensitive, product can switch to a separate random referral code later; only `lib/referral.ts` and the lookup change.
* **Copy changes** go in `content/referral.ts` only. Testimonials, stats and phone number are all there.
* **Design changes:** update `docs/reference/` first so it stays the source of truth, then port.
