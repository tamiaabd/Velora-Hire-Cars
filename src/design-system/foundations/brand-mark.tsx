import * as React from "react";

/**
 * BrandMark — the Velora Hire Cars mark.
 *
 * An original route-pin monogram: a platinum route arc joining an origin pin
 * (hollow) to a destination pin (filled champagne gold), on a midnight tile.
 * The geometry matches /public/favicon.svg so the favicon and website mark are
 * consistent.
 *
 * Amendment 4: implemented as an inline SVG React component (not CSS shapes),
 * using currentColor-aware CSS variables so it adapts to header/footer/mobile
 * contexts and both themes. The decorative SVG is aria-hidden; the accessible
 * name is carried by the wrapping link.
 */
export interface BrandMarkProps extends React.SVGProps<SVGSVGElement> {
  /** Render with the filled midnight tile (header on light, footer). Default true. */
  withTile?: boolean;
  /** Height in px; width scales with the viewBox. */
  size?: number;
}

export function BrandMark({
  withTile = true,
  size = 36,
  className,
  ...props
}: BrandMarkProps) {
  const tileId = React.useId();
  const platinumId = React.useId();
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      {...props}
    >
      <defs>
        <linearGradient id={tileId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--ds-color-surface-contrast, #14181F)" />
          <stop offset="1" stopColor="var(--ds-color-midnight, #0B0E13)" />
        </linearGradient>
        <linearGradient id={platinumId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--ds-color-foreground, #E7EAEC)" />
          <stop offset="1" stopColor="var(--ds-color-platinum, #AEB6BD)" />
        </linearGradient>
      </defs>
      {withTile ? (
        <>
          <rect x="2" y="2" width="60" height="60" rx="15" fill={`url(#${tileId})`} />
          <rect
            x="2.75"
            y="2.75"
            width="58.5"
            height="58.5"
            rx="14.25"
            fill="none"
            stroke="var(--ds-color-border, #2C333C)"
            strokeWidth="1.2"
          />
        </>
      ) : null}
      <path
        d="M18 44 C 26 44, 24 20, 32 20 C 40 20, 38 44, 46 44"
        fill="none"
        stroke={withTile ? `url(#${platinumId})` : "var(--ds-color-accent, currentColor)"}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle
        cx="18"
        cy="44"
        r="4.6"
        fill={withTile ? "var(--ds-color-midnight, #0B0E13)" : "transparent"}
        stroke={withTile ? `url(#${platinumId})` : "var(--ds-color-foreground, currentColor)"}
        strokeWidth="2.2"
      />
      <circle cx="46" cy="44" r="4.8" fill="var(--ds-color-gold, #C8A96A)" />
    </svg>
  );
}
