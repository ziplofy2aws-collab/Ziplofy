import { useId } from "react";

const palettes = {
  mint: ["#16866A", "#07523F", "#A4F0CF"],
  blue: ["#4879CE", "#294A94", "#BDD9FF"],
  violet: ["#885FC4", "#583591", "#E0CCFF"],
  amber: ["#C47B26", "#8D491B", "#FFE0A3"],
  rose: ["#C25C84", "#8C3159", "#FFD0E1"],
  teal: ["#2E929C", "#17616C", "#ACECED"],
} as const;

const glyphs = {
  builder: <>
    <rect x="2.5" y="3.5" width="19" height="17" rx="3" fill="white" />
    <path d="M4.5 9h15v8.5a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1z" fill="var(--icon-accent)" />
    <path d="M9 9h1.5v9.5H9z" fill="white" />
    <circle cx="6" cy="6.3" r=".9" fill="var(--icon-base)" />
    <circle cx="9" cy="6.3" r=".9" fill="var(--icon-base)" />
  </>,
  inbox: <>
    <path d="M11 8h7a4 4 0 0 1 4 4v8l-3.8-2.3H13a4 4 0 0 1-4-4V11z" fill="var(--icon-accent)" />
    <path d="M6 3h9a4 4 0 0 1 4 4v3a4 4 0 0 1-4 4H6.5L2 17V7a4 4 0 0 1 4-4Z" fill="white" />
    <path d="M6 7h8M6 10h5" stroke="var(--icon-base)" strokeWidth="1.5" strokeLinecap="round" />
  </>,
  pipeline: <>
    <rect x="3" y="4" width="5" height="14" rx="1.5" fill="white" />
    <rect x="9.5" y="4" width="5" height="17" rx="1.5" fill="var(--icon-accent)" />
    <rect x="16" y="4" width="5" height="11" rx="1.5" fill="white" />
    <path d="M5 8h1m5.5 0h1m5.5 0h1" stroke="var(--icon-base)" strokeWidth="1.3" strokeLinecap="round" />
  </>,
  voice: <>
    <rect x="3" y="9" width="2.5" height="6" rx="1.25" fill="var(--icon-accent)" />
    <rect x="7" y="6" width="2.5" height="12" rx="1.25" fill="white" />
    <rect x="11" y="3" width="2.5" height="18" rx="1.25" fill="white" />
    <rect x="15" y="6" width="2.5" height="12" rx="1.25" fill="white" />
    <rect x="19" y="9" width="2.5" height="6" rx="1.25" fill="var(--icon-accent)" />
  </>,
  research: <>
    <path d="m14.5 15 5.3 5.3" stroke="var(--icon-accent)" strokeWidth="3.3" strokeLinecap="round" />
    <circle cx="10" cy="10" r="5.8" stroke="white" strokeWidth="2.6" fill="none" />
    <path d="M10 6.5c0 2.3 1.3 3.5 3.5 3.5-2.2 0-3.5 1.2-3.5 3.5 0-2.3-1.3-3.5-3.5-3.5 2.2 0 3.5-1.2 3.5-3.5Z" fill="var(--icon-accent)" />
  </>,
  sales: <>
    <path d="M3 5v14a2 2 0 0 0 2 2h15" stroke="var(--icon-accent)" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="m7 15 4.3-4.4 2.8 2.6 5.2-6.3m-4.1 0h4.3v4.3" stroke="white" strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </>,
  api: <>
    <path d="m7.6 7-4.7 5 4.7 5m8.8-10 4.7 5-4.7 5" stroke="white" strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="m13.7 5-3.4 14" stroke="var(--icon-accent)" strokeWidth="2.2" strokeLinecap="round" />
  </>,
  retail: <>
    <path d="M8 8V6a4 4 0 0 1 8 0v2" stroke="var(--icon-accent)" strokeWidth="2.1" fill="none" />
    <path d="M4.8 7h14.4L21 19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="white" />
    <path d="M9 12a3 3 0 0 0 6 0" stroke="var(--icon-base)" strokeWidth="1.7" fill="none" strokeLinecap="round" />
  </>,
  services: <>
    <path d="M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" stroke="var(--icon-accent)" strokeWidth="2" fill="none" />
    <rect x="3" y="7" width="18" height="13" rx="3" fill="white" />
    <path d="M3 12h18" stroke="var(--icon-accent)" strokeWidth="2" />
    <rect x="10" y="10.5" width="4" height="4" rx="1" fill="var(--icon-base)" />
  </>,
  property: <>
    <path d="M13 10h6a2 2 0 0 1 2 2v8h-8z" fill="var(--icon-accent)" />
    <path d="M3 8.5 12 3l3 2v15H3z" fill="white" />
    <path d="M6.5 10h1m3-2h1m-5 6h1m3-2h1m6 2h1m-1 3h1" stroke="var(--icon-base)" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M9 20v-3h2v3" fill="var(--icon-base)" />
  </>,
  agency: <>
    <path d="M12 3a9 9 0 0 0-2 17.8h3a2 2 0 0 0 1.5-3.3 1.7 1.7 0 0 1 1.4-2.6h1.5A3.6 3.6 0 0 0 21 11.3 8.6 8.6 0 0 0 12 3Z" fill="white" />
    <circle cx="7.3" cy="12" r="1.3" fill="var(--icon-base)" />
    <circle cx="9.2" cy="8" r="1.3" fill="var(--icon-base)" />
    <circle cx="13.4" cy="7.1" r="1.3" fill="var(--icon-base)" />
    <circle cx="17" cy="10" r="1.3" fill="var(--icon-base)" />
  </>,
  education: <>
    <path d="M6.6 12.6v4.8c3.2 2.7 7.6 2.7 10.8 0v-4.8Z" fill="var(--icon-accent)" />
    <path d="m2 9.4 10-5 10 5-10 5z" fill="white" />
    <path d="M21 10v6" stroke="var(--icon-accent)" strokeWidth="1.6" strokeLinecap="round" />
  </>,
  hospitality: <>
    <path d="M10 7h4" stroke="var(--icon-accent)" strokeWidth="2" strokeLinecap="round" />
    <path d="M4 17a8 8 0 1 1 16 0z" fill="white" />
    <path d="M3 20h18" stroke="var(--icon-accent)" strokeWidth="2" strokeLinecap="round" />
    <path d="M8 13a5 5 0 0 1 3-2" stroke="var(--icon-base)" strokeWidth="1.35" fill="none" strokeLinecap="round" />
  </>,
};

export function NavbarDropdownIcon({ icon, tone }: { icon: keyof typeof glyphs; tone: keyof typeof palettes }) {
  const id = useId();
  const [highlight, base, accent] = palettes[tone];

  return (
    <svg viewBox="0 0 28 28" className="size-7" data-navbar-icon={icon} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={highlight} />
          <stop offset="1" stopColor={base} />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="26" height="26" rx="7.5" fill={`url(#${id})`} />
      <rect x="1.5" y="1.5" width="25" height="25" rx="7" fill="none" stroke="white" strokeOpacity=".18" />
      <g transform="translate(4 4) scale(.8333)" style={{ "--icon-accent": accent, "--icon-base": base } as React.CSSProperties}>
        {glyphs[icon]}
      </g>
    </svg>
  );
}
