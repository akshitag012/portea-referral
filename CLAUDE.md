# CLAUDE.md: Handover for Claude Code

You are picking up the Portea referral landing page (`refer.portea.com`). The page is **built and tested**. Your job is to get it onto GitHub, deployed as a preview, and then help engineering finish the backend wiring. Read this file fully before doing anything.

## 1. Context in one paragraph

Portea Medical (Indian home healthcare) is launching a patient referral program. An existing patient shares their personal link `refer.portea.com/patient/<PatientID>`. The person they refer lands on this page and either **requests a call back** (form) or **calls 080 6806 5286**. When that person completes their first visit, the referrer gets a **₹300 Amazon gift voucher**. The page never shows the referral code or the reward to the visitor.

## 2. Current state

* Next.js 14.2.35 (App Router), TypeScript, plain CSS. No Tailwind.
* One git commit already exists on the current branch. **No remote yet.**
* `npm test` runs 14 Playwright acceptance tests on mobile and desktop (28 runs), all passing. The API is mocked in tests.
* The UI matches the approved design (`docs/reference/index.html`) pixel for pixel at 390px and 1280px.
* The CRM write and patient lookup are **stubs** (`lib/crm.ts`). Leads are only logged to the server console.

Key files:

| Path | Purpose |
|---|---|
| `ENGINEERING.md` | Engineering action items 1 to 10. The backlog. |
| `docs/SPEC.md` | Product spec. Source of truth for behaviour and copy. |
| `docs/reference/` | Approved static design and screenshots. Source of truth for visuals. |
| `content/referral.ts` | **All copy**, phone number, testimonials, stats. |
| `app/globals.css` | All styles and design tokens (`:root`). |
| `components/LeadForm.tsx` | Form, validation states, submit, success and failure views. |
| `app/api/referral-lead/route.ts` | Lead API. Validation, honeypot, rate limit, attribution. |
| `lib/crm.ts` | **Stubs to replace:** `saveLead()`, `patientExists()`. |
| `middleware.ts`, `lib/referral.ts`, `lib/resolveRef.ts` | First touch referral cookie (30 days) and UTM capture. |
| `lib/analytics.ts` | `track()` helper for the 7 GA4 events. |
| `tests/referral.spec.ts` | Acceptance tests. |

## 3. Task 1: GitHub and Vercel preview (do this now)

1. Create a **private** GitHub repo named `portea-referral` under the user's account. Add it as `origin` and push the current branch (it may be `master` or `main`; push whichever exists and set it as default). Do not change any files before pushing.
2. Run `npm install`, `npm run build` and `npx playwright install chromium && npm test`. Report results. If anything fails, fix it with the smallest change and commit separately.
3. Deploy a preview to Vercel:
   * If the Vercel CLI is installed and logged in (`npx vercel whoami` succeeds), run `npx vercel --yes` from the repo root, then `npx vercel --prod --yes`. Report the URL.
   * Otherwise tell the user to import the repo at vercel.com (Add New → Project → portea-referral → Deploy, no settings changes).
   * Optional env vars: `NEXT_PUBLIC_SITE_URL` (set to the Vercel URL for the preview so Open Graph image links resolve), `NEXT_PUBLIC_GA_ID` (leave empty for now).
4. Give the user two links to share: `<vercel-url>/patient/PT1234567` (a referral link) and the repo URL. Remind them the form does not save leads yet, so it is a preview only.

## 4. Task 2 onwards: engineering backlog

Work through `ENGINEERING.md` section 3 **only when the user or an engineer asks**, in this order: CRM wiring (1), patient lookup (2), hosting (3), DNS (4), rate limit store (5), analytics (6), referral links per patient (7). Items 8 to 10 are telephony, voucher job and QA; help with those if asked.

For items 1 and 2 you need Portea's CRM and patient master API details. **Ask for them; do not invent endpoints or credentials.** Keep secrets in `.env.local` and document new variables in `.env.example`.

## 5. Rules

* **Do not change the design or copy** unless the user asks. Copy changes go in `content/referral.ts` only. Visual changes must be checked against `docs/reference/screenshots/`.
* **Keep `npm test` green.** Add tests for anything new (for example the CRM field mapping).
* **Do not weaken attribution rules:** first touch wins, an unknown or malformed code never blocks a lead, the code is never shown on the page.
* **Phone number** is 080 6806 5286, `tel:+918068065286`. Clinician count is **10,000+**. Testimonial consent is confirmed. These are final decisions.
* No WhatsApp entry point on this page for v1 (decided). Do not add one.
* Keep Next.js on the latest 14.2.x patch (or upgrade to 15 only if asked).
* Use small, clearly described commits. Never commit `.env.local` or secrets.
* Writing style for any user facing copy or docs: plain English, no dashes as punctuation, specific numbers over vague claims.

## 6. Open product question (flag, do not decide)

The URL exposes the real Portea Patient ID. The page shows nothing about the patient, so risk is low, but if the business decides IDs are sensitive, switch to random referral codes: change `lib/referral.ts` and the lookup in `lib/crm.ts`. Only do this if the user asks.
