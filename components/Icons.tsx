// Line icons used on the page. Stroke icons on a 24px grid.
type P = { className?: string };
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const PhoneIcon = ({ className }: P) => (
  <svg {...base} stroke="currentColor" className={className}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
  </svg>
);

export const TickIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#00979E" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12l5 5L20 7" />
  </svg>
);

const paths: Record<string, JSX.Element> = {
  nursing: (
    <>
      <path d="M12 5v14M5 12h14" />
      <rect x="3" y="3" width="18" height="18" rx="5" />
    </>
  ),
  attendant: (
    <>
      <circle cx="9" cy="7" r="3" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <path d="M16 11l2 2 4-4" />
    </>
  ),
  physio: (
    <>
      <circle cx="13" cy="4" r="2" />
      <path d="M8 21l3-6 3 2v4M11 15l1-5 4 2 3-1M12 10l-4 1-2 3" />
    </>
  ),
  equipment: (
    <>
      <path d="M3 18h18M5 18V9h9a4 4 0 0 1 4 4v5M5 13h13" />
      <circle cx="7" cy="20" r="1" />
      <circle cx="17" cy="20" r="1" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
    </>
  ),
  swap: <path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5" />,
};

export const ChipIcon = ({ name }: { name: string }) => (
  <span className="icon-chip">
    <svg {...base} stroke="#00979E">
      {paths[name]}
    </svg>
  </span>
);
