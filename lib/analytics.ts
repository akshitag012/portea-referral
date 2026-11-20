// Thin wrapper around gtag (SPEC section 7). No-ops if analytics is not loaded.

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

let baseProps: Record<string, unknown> = {};

export function setAnalyticsContext(props: Record<string, unknown>) {
  baseProps = { ...baseProps, ...props };
}

export function track(event: string, props: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const payload = { ...baseProps, ...props };
  if (typeof window.gtag === "function") {
    window.gtag("event", event, payload);
  } else if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event, ...payload });
  }
  if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.debug("[track]", event, payload);
  }
}
