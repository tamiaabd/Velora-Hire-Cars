/*
 * Responsive breakpoints — single documented source of truth.
 *
 * Amendment guardrail: CSS custom properties cannot be used inside @media
 * conditions, so we do NOT expose fake-usable `--ds-bp-*` media tokens. Instead
 * these literal pixel values are the shared source of truth:
 *   - JS resize/matchMedia logic reads the constants below.
 *   - CSS @media rules use these SAME literal values (documented in a comment
 *     block at the top of each module that needs them, e.g.
 *     public-homepage.module.css).
 *
 * Values align with the redesign responsive tiers:
 *   small mobile < sm(640) < large mobile < md(768) < tablet < lg(1024)
 *   < small desktop < xl(1280) < desktop < 2xl(1600) < large screens.
 */
export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1600,
} as const;

export type BreakpointKey = keyof typeof breakpoints;
