import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * BrandLogo — the Velora Hire Cars logo, theme-aware.
 *
 * Renders the approved PNG lockup and swaps between the light- and dark-theme
 * artwork via the `data-public-theme` attribute on <html> (see brand-logo.css),
 * so it works inside portaled UI (mobile navigation dialog) without JS.
 *
 * variant "full" — the Velora wordmark + "Hire Cars" strapline (header/footer).
 * variant "mark" — the V monogram only (compact slots such as the mobile dialog).
 *
 * The images are decorative by default (alt=""); pass `alt` when the logo is the
 * only carrier of the brand name (e.g. a dialog title).
 */
export interface BrandLogoProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "full" | "mark";
  /** Rendered height in px; width scales with the artwork's aspect ratio. */
  size?: number;
  alt?: string;
}

const ARTWORK = {
  full: { light: "/images/brand/logo-light.png", dark: "/images/brand/logo-dark.png", width: 361, height: 96 },
  mark: { light: "/images/brand/mark-light.png", dark: "/images/brand/mark-dark.png", width: 250, height: 218 },
} as const;

export function BrandLogo({
  variant = "full",
  size = 40,
  alt = "",
  className,
  ...props
}: BrandLogoProps) {
  const art = ARTWORK[variant];
  return (
    <span
      className={cn("ds-brand-logo", className)}
      style={{ height: size }}
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      {...props}
    >
      <img
        className="ds-brand-logo-img ds-brand-logo-light"
        src={art.light}
        width={art.width}
        height={art.height}
        alt=""
        decoding="async"
      />
      <img
        className="ds-brand-logo-img ds-brand-logo-dark"
        src={art.dark}
        width={art.width}
        height={art.height}
        alt=""
        aria-hidden="true"
        decoding="async"
      />
    </span>
  );
}
