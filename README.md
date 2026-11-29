# refer.portea.com

Referral landing page for Portea Medical's patient referral program. A referred person lands on `refer.portea.com/patient/<PatientID>` and either requests a call back or calls 080 6806 5286; the referrer gets a ₹300 Amazon gift voucher after the first visit.

* **Claude Code:** read `CLAUDE.md` first
* **Start here:** `ENGINEERING.md` (what is built, what engineering needs to do next)
* Product spec: `docs/SPEC.md`
* Approved design: `docs/reference/`

```bash
npm install
npm run dev        # http://localhost:3000/patient/PT1234567
npm test           # Playwright acceptance tests (API mocked)
```

Stack: Next.js 14 (App Router), TypeScript, plain CSS with design tokens in `app/globals.css`.

```
app/
  patient/[code]/page.tsx    refer.portea.com/patient/<code> (old /<code> links redirect here)
  page.tsx                   refer.portea.com/ and ?ref=<code>
  api/referral-lead/route.ts lead API (CRM write is a stub)
  layout.tsx                 metadata, Open Graph, fonts, GA
components/                  page sections, LeadForm, CallLink
content/referral.ts          all copy
lib/                         validation, attribution, analytics, rate limit, CRM stubs
middleware.ts                first touch referral and UTM cookies
public/                      logo, Open Graph image
tests/                       Playwright acceptance tests
```
