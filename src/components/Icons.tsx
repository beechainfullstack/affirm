/**
 * Hand-drawn glyph set for KAIROS — 1.5px strokes, no fills, no icon library.
 * Every glyph is a small diagram of the concept it names.
 */

interface IconProps {
  className?: string;
}

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "square" as const,
};

/** The rupture: a circle that has been broken open. */
export function GlyphRupture({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
      <path d="M12 3a9 9 0 1 0 9 9" />
      <path d="M12 3l-2.2 4.6 3.4 2.2-2.6 3.4 3.2 1.4-1.4 4.4" />
      <path d="M21 12l-3.6-1 1.2-3" />
    </svg>
  );
}

/** The clearing: an opening with a single being standing in it. */
export function GlyphClearing({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
      <path d="M5 4a9.5 9.5 0 1 0 14 0" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** The rhizome: growth with no root and no top. */
export function GlyphRhizome({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
      <path d="M4 12c4 0 4-6 8-6" />
      <path d="M4 12c4 0 4 6 8 6" />
      <path d="M12 6c3 0 4 3 8 3" />
      <path d="M12 18c3 0 4-3 8-3" />
      <circle cx="4" cy="12" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="12" cy="6" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="12" cy="18" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="20" cy="9" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="20" cy="15" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** The vector: a line of flight with direction. */
export function GlyphVector({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
      <path d="M4 18C8 18 9 8 20 6" />
      <path d="M20 6l-4.5.6M20 6l-1.4 4.3" />
    </svg>
  );
}

/** The cord: pull to rupture voluntarily. */
export function GlyphCord({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
      <path d="M12 2v6l-2 2 2 2-2 2 2 2" />
      <rect x="9.5" y="16" width="5" height="6" />
    </svg>
  );
}

export function GlyphLock({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      <path d="M12 14v2.5" />
    </svg>
  );
}

export function GlyphBell({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
      <path d="M6 17v-6a6 6 0 1 1 12 0v6" />
      <path d="M4 17h16M10 20h4" />
      <path d="M12 3v2" />
    </svg>
  );
}

export function GlyphClose({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
      <path d="M5 5l14 14M19 5L5 19" />
    </svg>
  );
}

export function GlyphCopy({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
      <rect x="8" y="8" width="12" height="12" />
      <path d="M4 16V4h12" />
    </svg>
  );
}

export function GlyphArrow({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
      <path d="M3 12h16M13 5l7 7-7 7" />
    </svg>
  );
}

export function GlyphSprout({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
      <path d="M12 21v-8" />
      <path d="M12 13c0-4-3-6-7-6 0 4 3 6 7 6z" />
      <path d="M12 10c0-3 2.5-5 6-5 0 3.5-2.5 5-6 5z" />
    </svg>
  );
}
