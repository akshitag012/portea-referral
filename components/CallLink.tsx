"use client";

import { ReactNode } from "react";
import { PHONE_TEL } from "../content/referral";
import { track } from "../lib/analytics";

/** Any tel: link on the page. Logs referral_call_click with its placement (SPEC section 7). */
export function CallLink({ placement, className, children }: { placement: string; className?: string; children: ReactNode }) {
  return (
    <a className={className} href={PHONE_TEL} onClick={() => track("referral_call_click", { placement })}>
      {children}
    </a>
  );
}
