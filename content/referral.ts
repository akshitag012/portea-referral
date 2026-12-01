// All copy for the referral landing page lives here so it can be edited
// (or translated later) without touching components.

export const PHONE_DISPLAY = "080 6806 5286";
export const PHONE_TEL = "tel:+918068065286";

export const SERVICES = [
  { value: "nursing", label: "Nursing" },
  { value: "trained_attendant", label: "Trained attendant" },
  { value: "physiotherapy", label: "Physiotherapy" },
  { value: "medical_equipment", label: "Medical equipment" },
] as const;

export type ServiceValue = (typeof SERVICES)[number]["value"];

export const copy = {
  meta: {
    title: "You have received the gift of care | Portea",
    description:
      "Someone who trusts Portea with their own family recommended us to you. Request a call back or call 080 6806 5286.",
    ogTitle: "You have received the gift of care",
    ogDescription:
      "Nurses, trained attendants, physiotherapy and medical equipment at home. Request a call back from Portea.",
  },
  header: { callLabel: "Call us" },
  hero: {
    kicker: "Recommended to you",
    title: "You have received the gift of care",
    lede: "Someone who trusts Portea with their own family thought of you. Tell us what you need and our team will call you back.",
    chips: ["Nursing", "Trained attendants", "Physiotherapy", "Medical equipment"],
    quickCallback: "Get a call back",
    quickCall: "Call us",
  },
  testimonials: [
    {
      quote: "Portea, Meena, Yogesh and the team stepped in to provide invaluable day and night care.",
      initial: "S",
      who: "Sucheta Govil, Delhi · Elder care",
    },
    {
      quote:
        "He treats my father not just as a patient, but with patience, respect and love, like his own family member. Because of his care, we feel completely safe and confident managing my father’s recovery at home.",
      initial: "D",
      who: "Family of Mr. Dev Raj · Tracheostomy nursing care",
    },
    {
      quote: "Saba is doing a great job and I have never felt the need to call anybody else for any services.",
      initial: "Z",
      who: "Zaka Nasir Shaikh, Kolkata · Elder care",
    },
    {
      quote: "Her services and motivation are excellent. My mother is improving day by day.",
      initial: "K",
      who: "Krishnamma · Physiotherapy",
    },
  ],
  proof: [
    { value: "2M+", label: "patients served" },
    { value: "10,000+", label: "clinicians" },
    { value: "2013", label: "caring since" },
  ],
  form: {
    title: "Tell us what you need",
    sub: "Four details, then our care team takes it from there.",
    name: "Name",
    namePlaceholder: "Your name",
    phone: "Mobile number",
    phonePlaceholder: "10 digit mobile",
    city: "City",
    cityPlaceholder: "Bengaluru",
    service: "Service",
    submit: "Request a call back",
    submitting: "Sending…",
    consent: "By requesting a call you agree to be contacted by Portea by phone or WhatsApp about your request.",
    orCall: "Or call our referral team now",
    callButton: `Call ${PHONE_DISPLAY}`,
    tellThem: "Tell them who referred you.",
    errors: {
      name: "Please enter your name.",
      phone: "Enter a 10 digit Indian mobile number.",
      city: "Please enter your city.",
    },
    failure: "Something went wrong. Please try again, or call us on",
    successTitle: (first: string) => `Thank you, ${first}`,
    successText: (phone: string, service: string, city: string) =>
      `Our care team will call you on +91 ${phone} about ${service} in ${city}.`,
    again: "Change details",
  },
  band: [
    { value: "2M+", label: "patients served at home" },
    { value: "10,000+", label: "doctors, nurses, physios and attendants" },
    { value: "Since 2013", label: "India's home healthcare pioneers" },
  ],
  services: {
    kicker: "What we bring home",
    title: "Care your family can count on",
    cards: [
      { service: "nursing", title: "Nursing", body: "Wound care, injections, vitals, catheter care and infusions.", cta: "Request nursing", icon: "nursing" },
      { service: "trained_attendant", title: "Trained attendants", body: "Day to day help for elders and patients, 12 or 24 hour shifts.", cta: "Request an attendant", icon: "attendant" },
      { service: "physiotherapy", title: "Physiotherapy", body: "Rehab, mobility, chronic pain and fall prevention.", cta: "Request physio", icon: "physio" },
      { service: "medical_equipment", title: "Medical equipment", body: "Hospital beds, wheelchairs, oxygen and monitors, delivered.", cta: "Request equipment", icon: "equipment" },
    ] as { service: ServiceValue; title: string; body: string; cta: string; icon: string }[],
  },
  why: {
    kicker: "Why families recommend Portea",
    title: "The reasons people pass our name on",
    cards: [
      { title: "Verified, trained caregivers", body: "Every nurse and attendant is background checked and trained by Portea before they come to your home.", icon: "shield" },
      { title: "One person to call", body: "A care coordinator who knows your family and answers your WhatsApp group.", icon: "person" },
      { title: "A replacement if it isn't right", body: "Not the right fit? We arrange a new caregiver and check in once they have settled.", icon: "swap" },
    ],
  },
  steps: {
    kicker: "What happens next",
    title: "From your request to care at home",
    items: [
      { title: "We call you back", body: "Someone from our care team calls the number you share." },
      { title: "We understand the need", body: "We ask about the patient and match the right caregiver or clinician." },
      { title: "Care begins at home", body: "Your coordinator stays in touch through the course of care." },
    ],
  },
  images: {
    hero: { src: "/images/nurse-with-family.webp", width: 1200, height: 800, alt: "A Portea nurse sitting with an elderly woman and her daughter at home, all smiling" },
    closing: { src: "/images/physio-at-home.png", width: 600, height: 512, alt: "A Portea physiotherapist guiding a woman through a resistance band stretch at home" },
  },
  closing: {
    title: "Ready to bring care home?",
    body: "Request a call back, or call our referral team on",
    callback: "Request a call back",
  },
  footer: {
    legal: "© 2026 Healthvista India Private Limited. Portea™ is a brand of Healthvista India Private Limited.",
    privacy: { label: "Privacy Policy", href: "https://www.portea.com/privacy-policy" },
    terms: { label: "Terms and Conditions", href: "https://www.portea.com/terms-and-conditions" },
  },
  notFound: {
    title: "This page doesn't exist",
    body: "The link may be incomplete. You can still reach our team on",
    home: "Go to portea.com",
  },
};
