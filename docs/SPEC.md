# Portea Referral Landing Page: Build Spec

Version 1.1, 20 Nov 2026 (built; see ENGINEERING.md for remaining work)
Owner: Portea product
Reference build: `docs/reference/index.html`. The Next.js app in this repo matches it pixel for pixel at 390px and 1280px.

---

## 1. What we are building

A single page that a referred person (the **referee**) lands on when an existing Portea patient (the **referrer**) shares their personal referral link. The page gives the referee two ways to reach Portea:

1. **Request a call back** through a 4 field form on the page (the "URL" path)
2. **Call the referral line** at **080 6806 5286** (`tel:+918068065286`)

The referrer earns a ₹300 Amazon gift voucher after the referee's first completed visit. The page never mentions the reward and never shows the referral code to the referee.

### Out of scope for v1

* WhatsApp chat entry point (removed on purpose; may return after the walkathon pilot)
* Referrer dashboard, voucher issuing, referrer notifications
* Hindi or other languages (keep all strings in one place so i18n can be added later)
* Showing the referrer's name on the page

---

## 2. URLs and routing

| URL | Behaviour |
|---|---|
| `https://refer.portea.com/patient/<referralcode>` | Main entry. `<referralcode>` is the referrer's **Portea Patient ID**. Render the page with the code captured for attribution. |
| `https://refer.portea.com/?ref=<referralcode>` | Fallback form of the same link. Treat identically. |
| `https://refer.portea.com/<referralcode>` | Old style link. Permanent redirect (308) to `/patient/<referralcode>`, keeping the query string. `/patient` with no code redirects to `/`. |
| `https://refer.portea.com/` | No code. Render the same page; leads are saved with `ref = null` and source `referral_page_no_code`. |
| Any unknown path with extra segments, e.g. `/abc/def` | 404 page in Portea style with a link to `portea.com`. |

**Referral code rules**

* Accept `[A-Za-z0-9_-]{3,32}`. Anything else is treated as no code (do not 404, still render the page).
* Normalise to upper case before storing.
* Validate server side against the patient master. If the ID does not exist, still accept the lead but set `ref_status = "unknown"` so ops can review. Never block the referee because of a bad code.
* Persist the code client side for 30 days (first party cookie `portea_ref`, `SameSite=Lax`). If the referee lands on `/` later without a code, use the cookie value. First touch wins: do not overwrite an existing cookie with a different code.
* Preserve and store UTM parameters (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`) if present. Campaign links will add these per channel (WhatsApp campaign, NPS message, flyer, card).

---

## 3. Page structure (top to bottom)

Match `docs/reference/screenshots/desktop-full.png` and `docs/reference/screenshots/mobile-full.png`.

| # | Section | Notes |
|---|---|---|
| 1 | **Sticky header** | Portea logo (`assets/portea-logo.svg`, 40px tall mobile, 46px from 640px) on the left. Right side: phone icon + "Call us" (label hidden under 640px) + **080 6806 5286**, whole block is a `tel:` link. White background, 1px bottom border `#E9ECEF`. |
| 2 | **Hero, left column** | Kicker "Recommended to you". H1 "You have received the gift of care". Lede paragraph. Four service chips. **Mobile only (under 960px):** two buttons side by side, "Get a call back" (scrolls to form) and "Call us" (`tel:`). |
| 3 | **Testimonials** | 4 cards, 2x2 grid from 720px, horizontal scroll snap carousel below 720px. Each card: 5 stars, quote in Fraunces, avatar initial, attribution line. Content in section 6. |
| 4 | **Proof strip** | 3 stats in a bordered white box: 2M+ patients served, 10,000+ clinicians, 2013 caring since. |
| 5 | **Form card (hero, right column)** | Sticky on desktop (top offset 96px). Sits below the proof strip on mobile, anchor `#request`. Details in section 4. |
| 6 | **Stat band** | Dark ink gradient band, 3 stats. |
| 7 | **Services** | "What we bring home" / "Care your family can count on". 4 clickable cards. Clicking a card preselects that service in the form, scrolls to `#request`, and focuses the Name field. |
| 8 | **Why families recommend Portea** | 3 cards on mist background. |
| 9 | **What happens next** | 3 numbered steps. |
| 10 | **Closing CTA** | "Ready to bring care home?" with two buttons: "Request a call back" (anchor to form) and "Call 080 6806 5286" (`tel:`). |
| 11 | **Footer** | Legal line, Privacy Policy and Terms links to portea.com. |

---

## 4. Form: request a call back

### Fields

| Field | Name | Type | Required | Validation | Notes |
|---|---|---|---|---|---|
| Name | `name` | text | Yes | 2 to 80 chars after trim | `autocomplete="name"` |
| Mobile number | `phone` | tel, numeric keypad | Yes | Indian mobile, 10 digits, regex `^[6-9]\d{9}$` after stripping non digits | Fixed `+91` prefix shown, not editable. `autocomplete="tel-national"` |
| City | `city` | text | Yes | 2 to 60 chars | Placeholder "Bengaluru". v2 may switch to a dropdown of serviceable cities. |
| Service | `service` | select | Yes (defaulted) | One of the enum below | Default "Nursing" |
| Referral code | `ref` | hidden | No | See section 2 | Never visible |

Service enum (value / label): `nursing` / Nursing, `trained_attendant` / Trained attendant, `physiotherapy` / Physiotherapy, `medical_equipment` / Medical equipment.

### Behaviour

* Validate on submit, then live per field after the first failed submit.
* Inline error text under each field, red `#C2410C`, field border turns red. Focus moves to the first invalid field. See `docs/reference/screenshots/mobile-errors.png`.
  * Name: "Please enter your name."
  * Mobile: "Enter a 10 digit Indian mobile number."
  * City: "Please enter your city."
* Submit button shows a loading state ("Sending…", disabled) while the request is in flight. Prevent double submit.
* **Success:** replace the form with the success view (see `docs/reference/screenshots/mobile-success.png`): tick icon, "Thank you, {first name}", "Our care team will call you on +91 {phone} about {service} in {city}.", and a "Change details" button that restores the filled form. Scroll the card into view on mobile.
* **Failure (network or 5xx):** keep the form filled, show a banner above the button: "Something went wrong. Please try again, or call us on 080 6806 5286." with the number as a `tel:` link.
* Consent line under the button (keep as is): "By requesting a call you agree to be contacted by Portea by phone or WhatsApp about your request."
* Below the form: "Or call our referral team now", a full width outline button "Call 080 6806 5286", then "Tell them who referred you."
* Spam protection: a hidden honeypot field (`website`) that must be empty, plus server side rate limiting (section 5).

---

## 5. Lead API

The dev team owns the backend and CRM wiring. Contract the front end expects:

`POST /api/referral-lead`

```json
{
  "name": "Anita Rao",
  "phone": "9876543210",
  "city": "Bengaluru",
  "service": "nursing",
  "ref": "PT1234567",
  "utm": { "source": "whatsapp", "medium": "referral", "campaign": "patient_referral_nov26", "content": null },
  "page_url": "https://refer.portea.com/patient/PT1234567",
  "website": ""
}
```

Responses

* `201 { "lead_id": "..." }` on success
* `422 { "errors": { "phone": "..." } }` on validation failure (front end maps errors to fields)
* `429` when rate limited (show the generic failure banner)

Server side requirements

* Re validate every field with the same rules as the client.
* Store `phone` as E.164 (`+919876543210`).
* Lead source: `patient_referral`. Sub source: `referral_link` (or `referral_page_no_code` when `ref` is null).
* Look up `ref` against the patient master; save `referrer_patient_id` and `ref_status` (`valid` / `unknown` / `none`).
* Duplicate check: same phone within 7 days updates the existing lead instead of creating a new one, and keeps the first referrer (first touch attribution).
* Rate limit: 5 submissions per IP per 10 minutes, 3 per phone per day.
* Push the lead to the B2C sales queue so a call back happens. Target: first call within 30 minutes during working hours.
* The voucher trigger (referee's first completed visit, then ₹300 to the referrer) runs off `referrer_patient_id` in the backend. Not part of this page.

### Phone path attribution

Calls to 080 6806 5286 do not carry the code. The call script asks "Who referred you to Portea?" and the agent records the referrer's name or phone, which ops matches to a Patient ID. Log `tel:` clicks (section 7) so we can size this channel.

---

## 6. Content

All copy is final unless marked. Keep it in one strings file.

**Header:** "Call us" · "080 6806 5286"

**Hero**
* Kicker: Recommended to you
* H1: You have received the gift of care
* Lede: Someone who trusts Portea with their own family thought of you. Tell us what you need and our team will call you back.
* Chips: Nursing · Trained attendants · Physiotherapy · Medical equipment
* Mobile buttons: Get a call back · Call us

**Testimonials** (sourced from portea.com and a family letter; consent confirmed by product)

1. "Portea, Meena, Yogesh and the team stepped in to provide invaluable day and night care." Sucheta Govil, Delhi · Elder care
2. "He treats my father not just as a patient, but with patience, respect and love, like his own family member. Because of his care, we feel completely safe and confident managing my father's recovery at home." Family of Mr. Dev Raj · Tracheostomy nursing care
3. "Saba is doing a great job and I have never felt the need to call anybody else for any services." Zaka Nasir Shaikh, Kolkata · Elder care
4. "Her services and motivation are excellent. My mother is improving day by day." Krishnamma · Physiotherapy

**Proof strip:** 2M+ patients served · 10,000+ clinicians · 2013 caring since (10,000+ confirmed by product)

**Form card:** "Tell us what you need" / "Four details, then our care team takes it from there." / button "Request a call back"

**Stat band:** 2M+ patients served at home · 10,000+ doctors, nurses, physios and attendants · Since 2013, India's home healthcare pioneers

**Services cards** (title, body, link text)
* Nursing: Wound care, injections, vitals, catheter care and infusions. "Request nursing"
* Trained attendants: Day to day help for elders and patients, 12 or 24 hour shifts. "Request an attendant"
* Physiotherapy: Rehab, mobility, chronic pain and fall prevention. "Request physio"
* Medical equipment: Hospital beds, wheelchairs, oxygen and monitors, delivered. "Request equipment"

**Why families recommend Portea** / "The reasons people pass our name on"
* Verified, trained caregivers: Every nurse and attendant is background checked and trained by Portea before they come to your home.
* One person to call: A care coordinator who knows your family and answers your WhatsApp group.
* A replacement if it isn't right: Not the right fit? We arrange a new caregiver and check in once they have settled.

**What happens next** / "From your request to care at home"
1. We call you back: Someone from our care team calls the number you share.
2. We understand the need: We ask about the patient and match the right caregiver or clinician.
3. Care begins at home: Your coordinator stays in touch through the course of care.

**Closing:** "Ready to bring care home?" / "Request a call back, or call our referral team on 080 6806 5286."

**Footer:** © 2026 Healthvista India Private Limited. Portea™ is a brand of Healthvista India Private Limited. · Privacy Policy · Terms and Conditions

---

## 7. Analytics

Fire these events (GA4 or whatever portea.com uses). Every event carries `ref_present` (bool), `ref_status` when known, and UTM values.

| Event | When |
|---|---|
| `referral_page_view` | Page load |
| `referral_call_click` | Any `tel:` link click; include `placement`: `header`, `hero_mobile`, `form_card`, `closing`, `error_banner` |
| `referral_form_start` | First focus on any form field |
| `referral_service_card_click` | Service card click; include `service` |
| `referral_form_submit` | Submit pressed and client validation passed |
| `referral_form_success` | API returned 201 |
| `referral_form_error` | API failure; include `status` |

Core funnel to report weekly: page views, call clicks, form starts, form successes, by `utm_source`.

---

## 8. Design system

Values live in the `:root` block of `app/globals.css`.

| Token | Value | Use |
|---|---|---|
| teal | `#00979E` | Primary, icons, button gradient start |
| teal dark | `#007A80` | Links, kicker text |
| teal deep | `#00767C` | Button gradient end |
| teal tint | `#E8F5F6` | Chips, icon backgrounds |
| teal pale | `#8FE0E3` | Numbers on dark band |
| ink | `#0D2222` | Headings, body text |
| ink 2 | `#114143` | Band gradient end |
| muted | `#5A6868` | Secondary text |
| ivory | `#FAF7F1` | Page background |
| mist | `#EEF4F4` | Alternate section background |
| line | `#D5E3E3` | Input and card borders |
| amber | `#E08A0B` | Stars |
| error | `#C2410C` | Validation |

* Fonts: **Fraunces 600** for headings and quotes, **Poppins 400/500/700** for everything else (Google Fonts; self host via `next/font` if using Next.js).
* Radius: cards 16px, form card 20px, inputs 10px, buttons and chips fully rounded.
* Primary button: 135° gradient teal to teal deep, white text, 48px min height. Hover lifts 1px with a teal glow shadow.
* Container: max width 1160px, 20px side padding (respect `env(safe-area-inset-*)`).
* Breakpoints: 640px (header label), 720px (testimonial grid), 760px (3 column grids), 900px (4 column services), 960px (two column hero, sticky form).
* Logo: use `assets/portea-logo.svg` as provided (official file from portea.com). Do not recolour or recreate it. Alt text "Portea, heal at home".

---

## 9. SEO, sharing and performance

* `noindex, nofollow` on every referral URL (personal links should not be indexed).
* Open Graph tags as in the reference `<head>`. Upload `assets/og-image.png` (1200x630) to `https://refer.portea.com/og-image.png`. This is what WhatsApp shows when a referrer shares the link, so test the preview on a real phone before launch.
* Lighthouse mobile targets: Performance 90+, Accessibility 95+, Best Practices 95+.
* LCP under 2.5s on a mid range Android over 4G. Page specific JS under 20 KB on top of the Next.js and React runtime (current build: 102 KB first load JS in total).
* No third party scripts other than analytics.

## 10. Accessibility

* WCAG 2.1 AA colour contrast (current palette passes).
* All inputs have visible labels; errors linked with `aria-describedby`; success view announced with `role="status"`.
* Visible focus ring: 3px `rgba(0,151,158,0.35)`.
* Testimonial carousel scrollable by keyboard and touch.
* Respect `prefers-reduced-motion` (no smooth scroll, no hover transforms).
* Tap targets at least 44px.

---

## 11. Acceptance criteria

1. Visiting `/patient/PT1234567` and submitting the form creates a lead with `ref = "PT1234567"`, correct source, UTMs and E.164 phone.
2. Visiting `/` after an earlier visit to `/patient/PT1234567` (same browser, within 30 days) still attributes the lead to `PT1234567`.
3. A malformed code renders the page normally and saves the lead with `ref_status = "none"`.
4. Every call button opens the dialler with +91 80680 65286 on Android and iOS.
5. Invalid submissions show the exact error strings from section 4 and do not hit the API.
6. Success view shows the first name, phone, service and city the user entered.
7. API failure shows the fallback banner with a working call link; the form keeps its values.
8. Clicking a service card preselects that service and focuses Name.
9. Page matches the reference screenshots at 390px and 1280px widths (no horizontal scroll at 320px).
10. WhatsApp link preview shows the OG image and title.
11. All analytics events in section 7 fire with the right properties (check in GA DebugView).
12. Lighthouse targets in section 9 are met on the production URL.

## 12. Decisions and remaining work

Resolved by product on 20 Nov 2026:

* Clinician count is **10,000+** everywhere.
* Testimonial consent is in place.
* **080 6806 5286** is the correct referral line.

CRM wiring, DNS, hosting and the other launch tasks are engineering action items, tracked in `ENGINEERING.md`.
