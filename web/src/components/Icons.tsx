/*
 * Small line icons (review round 2026-12-05): drawn like the sheet (1.4px strokes, square ends), 16px, decorative
 * only. Every icon sits beside a word or a value that says the same thing, so screen readers skip them.
 */
import type { ReactNode } from "react";

type IconProps = { className?: string };

const base = "shrink-0";

function Svg({ className = "", children }: IconProps & { children: ReactNode }) {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" className={`${base} ${className}`}>
      {children}
    </svg>
  );
}

/** A bed: bedrooms. */
export function BedIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M1.5 13V3.5M1.5 10.5h13V13M14.5 10.5V8a1.5 1.5 0 0 0-1.5-1.5H7v4" />
      <rect x="3" y="7" width="3" height="2" />
    </Svg>
  );
}

/** A plan with its dimension ticks: the size in square metres. */
export function AreaIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="3.5" width="9" height="9" />
      <path d="M1 3.5v9M.5 3.5h1M.5 12.5h1M3.5 15h9M3.5 14.5v1M12.5 14.5v1" />
    </Svg>
  );
}

/** A key: delivery. */
export function KeyIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="5" cy="8" r="3" />
      <path d="M8 8h7M12.5 8v2.5M14.5 8v2" />
    </Svg>
  );
}

/** A pin: a place. */
export function PinIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M8 15s5-4.6 5-8.5A5 5 0 0 0 3 6.5C3 10.4 8 15 8 15Z" />
      <circle cx="8" cy="6.5" r="1.8" />
    </Svg>
  );
}

/** A phone receiver. */
export function PhoneIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5.5 1.5h-3a1 1 0 0 0-1 1C1.5 9 7 14.5 13.5 14.5a1 1 0 0 0 1-1v-3l-3.3-1.2-1.6 1.6A8.5 8.5 0 0 1 5.1 6.4l1.6-1.6L5.5 1.5Z" />
    </Svg>
  );
}

/** A chat bubble: WhatsApp. */
export function ChatIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M2 14.5l1-3.2A6.2 6.2 0 1 1 5.6 13.6L2 14.5Z" />
    </Svg>
  );
}

/** An envelope: e-mail. */
export function MailIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="1.5" y="3.5" width="13" height="9" />
      <path d="M1.5 4l6.5 5 6.5-5" />
    </Svg>
  );
}

/** A tick in a circle: verified. */
export function CheckIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="8" cy="8" r="6.5" />
      <path d="M5 8.2l2 2 4-4.4" />
    </Svg>
  );
}

/** A building: compounds. */
export function BuildingIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M2.5 14.5v-11h7v11M9.5 6.5h4v8M1 14.5h14" />
      <path d="M4.5 6h1M6.5 6h1M4.5 8.5h1M6.5 8.5h1M4.5 11h1M6.5 11h1M11 9h1M11 11.5h1" />
    </Svg>
  );
}

/** A calculator. */
export function CalcIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="2.5" y="1.5" width="11" height="13" />
      <path d="M4.5 4h7v2.5h-7zM5 9h1M7.5 9h1M10 9h1M5 11.5h1M7.5 11.5h1M10 11.5h1" />
    </Svg>
  );
}

/** A small chart: reports and indicators. */
export function ChartIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M1.5 14.5h13M3.5 12V8M7 12V4.5M10.5 12V7M14 12V2.5" />
    </Svg>
  );
}
