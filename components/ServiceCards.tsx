"use client";

import { copy } from "../content/referral";
import { track } from "../lib/analytics";
import { ChipIcon } from "./Icons";
import { SELECT_SERVICE_EVENT } from "./LeadForm";

export function ServiceCards() {
  return (
    <div className="grid-4">
      {copy.services.cards.map((c) => (
        <button
          key={c.service}
          className="card"
          type="button"
          onClick={() => {
            track("referral_service_card_click", { service: c.service });
            window.dispatchEvent(new CustomEvent(SELECT_SERVICE_EVENT, { detail: c.service }));
          }}
        >
          <ChipIcon name={c.icon} />
          <h3>{c.title}</h3>
          <p>{c.body}</p>
          <span className="go">{c.cta}</span>
        </button>
      ))}
    </div>
  );
}
