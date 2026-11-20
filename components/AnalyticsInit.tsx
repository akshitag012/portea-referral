"use client";

import { useEffect } from "react";
import { setAnalyticsContext, track } from "../lib/analytics";
import { UTM_KEYS } from "../lib/referral";

/** Sets shared event properties and fires referral_page_view once. */
export function AnalyticsInit({ refPresent }: { refPresent: boolean }) {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const utm: Record<string, string> = {};
    for (const k of UTM_KEYS) {
      const v = params.get(k);
      if (v) utm[k] = v;
    }
    setAnalyticsContext({ ref_present: refPresent, ...utm });
    track("referral_page_view");
  }, [refPresent]);
  return null;
}
