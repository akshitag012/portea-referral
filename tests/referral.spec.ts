import { expect, Page, test } from "@playwright/test";

// Acceptance criteria from SPEC section 11. The lead API is mocked so these run without the CRM.

type Captured = { body?: Record<string, unknown> };

async function mockApi(page: Page, status = 201) {
  const captured: Captured = {};
  await page.route("**/api/referral-lead", async (route) => {
    captured.body = route.request().postDataJSON();
    await route.fulfill({ status, contentType: "application/json", body: status === 201 ? '{"lead_id":"t1"}' : '{"error":"x"}' });
  });
  return captured;
}

async function fill(page: Page, name = "Anita Rao", phone = "9876543210", city = "Bengaluru") {
  await page.fill("#name", name);
  await page.fill("#phone", phone);
  await page.fill("#city", city);
}

async function submit(page: Page) {
  await page.locator('#request button[type="submit"]').click();
}

test("1. code in the path is sent with the lead", async ({ page }) => {
  const cap = await mockApi(page);
  await page.goto("/patient/PT1234567?utm_source=whatsapp&utm_campaign=nov26");
  await fill(page);
  await submit(page);
  await expect(page.getByRole("status")).toBeVisible();
  expect(cap.body?.ref).toBe("PT1234567");
  expect(cap.body?.phone).toBe("9876543210");
  expect((cap.body?.utm as Record<string, string>).utm_source).toBe("whatsapp");
});

test("2. first touch: an earlier code is kept on later visits", async ({ page }) => {
  const cap = await mockApi(page);
  await page.goto("/patient/PT1234567");
  await page.goto("/patient/OTHER999");
  await page.goto("/");
  await fill(page);
  await submit(page);
  await expect(page.getByRole("status")).toBeVisible();
  expect(cap.body?.ref).toBe("PT1234567");
});

test("3. malformed code still renders the page, unattributed", async ({ page }) => {
  const cap = await mockApi(page);
  const res = await page.goto("/patient/a!");
  expect(res?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("You have received the gift of care");
  await fill(page);
  await submit(page);
  await expect(page.getByRole("status")).toBeVisible();
  expect(cap.body?.ref).toBeNull();
});

test("3b. extra path segments return 404", async ({ page }) => {
  const res = await page.goto("/patient/abc/def");
  expect(res?.status()).toBe(404);
});

test("3c. old style /<code> links redirect to /patient/<code> and keep attribution", async ({ page }) => {
  const cap = await mockApi(page);
  await page.goto("/PT7654321?utm_source=sms");
  expect(new URL(page.url()).pathname).toBe("/patient/PT7654321");
  expect(new URL(page.url()).searchParams.get("utm_source")).toBe("sms");
  await fill(page);
  await submit(page);
  await expect(page.getByRole("status")).toBeVisible();
  expect(cap.body?.ref).toBe("PT7654321");
});

test("3d. /patient with no code goes to the home page", async ({ page }) => {
  await page.goto("/patient");
  expect(new URL(page.url()).pathname).toBe("/");
});

test("4. every call button dials the referral line", async ({ page }) => {
  await page.goto("/patient/PT1234567");
  const hrefs = await page.locator('a[href^="tel:"]').evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  expect(hrefs.length).toBeGreaterThanOrEqual(4);
  for (const h of hrefs) expect(h).toBe("tel:+918068065286");
});

test("5. invalid input shows errors and does not call the API", async ({ page }) => {
  let called = false;
  await page.route("**/api/referral-lead", (r) => {
    called = true;
    return r.fulfill({ status: 201, body: "{}" });
  });
  await page.goto("/patient/PT1234567");
  await submit(page);
  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await expect(page.getByText("Enter a 10 digit Indian mobile number.")).toBeVisible();
  await expect(page.getByText("Please enter your city.")).toBeVisible();
  await expect(page.locator("#name")).toBeFocused();
  await page.fill("#phone", "12345");
  await expect(page.getByText("Enter a 10 digit Indian mobile number.")).toBeVisible();
  expect(called).toBe(false);
});

test("6. success view echoes the details", async ({ page }) => {
  await mockApi(page);
  await page.goto("/patient/PT1234567");
  await fill(page);
  await page.selectOption("#service", "physiotherapy");
  await submit(page);
  await expect(page.getByRole("status")).toContainText("Thank you, Anita");
  await expect(page.getByRole("status")).toContainText("+91 9876543210 about physiotherapy in Bengaluru");
  await page.getByRole("button", { name: "Change details" }).click();
  await expect(page.locator("#name")).toHaveValue("Anita Rao");
});

test("7. API failure shows the fallback banner and keeps values", async ({ page }) => {
  await mockApi(page, 500);
  await page.goto("/patient/PT1234567");
  await fill(page);
  await submit(page);
  const banner = page.locator(".form-banner");
  await expect(banner).toContainText("Something went wrong");
  await expect(banner.locator('a[href="tel:+918068065286"]')).toBeVisible();
  await expect(page.locator("#name")).toHaveValue("Anita Rao");
});

test("8. service card preselects the service and focuses Name", async ({ page }) => {
  await page.goto("/patient/PT1234567");
  await page.getByRole("button", { name: /Medical equipment/ }).click();
  await expect(page.locator("#service")).toHaveValue("medical_equipment");
  await expect(page.locator("#name")).toBeFocused();
});

for (const width of [320, 390, 1280]) {
  test(`9. no horizontal scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/patient/PT1234567");
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(sw).toBeLessThanOrEqual(width);
  });
}

test("10. Open Graph and noindex tags are present", async ({ page }) => {
  await page.goto("/patient/PT1234567");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "You have received the gift of care");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /og-image\.png$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("11. analytics events fire with properties", async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { __ev: unknown[] }).__ev = [];
    (window as unknown as { gtag: (...a: unknown[]) => void }).gtag = (...a: unknown[]) => (window as unknown as { __ev: unknown[] }).__ev.push(a);
  });
  await mockApi(page);
  await page.goto("/patient/PT1234567?utm_source=flyer");
  await page.locator('header a[href^="tel:"]').evaluate((a) => a.addEventListener("click", (e) => e.preventDefault()));
  await page.locator('header a[href^="tel:"]').click();
  await fill(page);
  await submit(page);
  await expect(page.getByRole("status")).toBeVisible();
  const events = await page.evaluate(() => (window as unknown as { __ev: [string, string, Record<string, unknown>][] }).__ev.map((e) => ({ name: e[1], props: e[2] })));
  const names = events.map((e) => e.name);
  for (const n of ["referral_page_view", "referral_call_click", "referral_form_start", "referral_form_submit", "referral_form_success"]) expect(names).toContain(n);
  const view = events.find((e) => e.name === "referral_page_view")!;
  expect(view.props.ref_present).toBe(true);
  expect(view.props.utm_source).toBe("flyer");
  expect(events.find((e) => e.name === "referral_call_click")!.props.placement).toBe("header");
});

test("12. hero and closing photos load with alt text", async ({ page }) => {
  await page.goto("/patient/PT1234567");
  for (const sel of [".hero-photo", ".closing-photo"]) {
    const img = page.locator(sel);
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveAttribute("alt", /Portea/);
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  }
});
