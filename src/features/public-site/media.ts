/**
 * Central media registry for the public site.
 *
 * Production image files live under /public/images and are served as static
 * assets (the site is a Next.js static export with `next/image` disabled).
 * Multiple components may reference the same shared file via these aliases —
 * no optimized file is duplicated across folders.
 *
 * Add every photographic asset here so paths + alt text stay consistent and
 * are never hard-coded across components.
 */

export const media = {
  hero: {
    desktop: "/images/home/hero-desktop.webp",
    mobile: "/images/home/hero-mobile.webp",
  },
  airportFeature: "/images/home/airport-feature.webp",
  ogShare: "/images/og-share.jpg",

  services: {
    airport: "/images/services/airport.webp",
    local: "/images/services/local.webp",
    // Card→image reshuffle (2026-07-24): keys are stable ids, files moved between
    // cards. accessible → wheelchair.webp (former hero, silver taxi) on the Wheelchair
    // card; corporate → accessible.webp (the van) on the Corporate card; maxi →
    // corporate.webp (premium sedan) on the Maxi card.
    accessible: "/images/services/wheelchair.webp",
    corporate: "/images/services/accessible.webp",
    maxi: "/images/services/corporate.webp",
  },

  about: {
    sydney: "/images/about/about-sydney.webp",
    sydneyNight: "/images/about/about-sydney-night.webp",
  },
} as const;

/** Descriptive alt text per asset (meaningful images get real text; decorative uses empty). */
export const mediaAlt = {
  heroDesktop:
    "A chauffeur in white gloves assisting a passenger from a black sedan outside a modern building at golden hour.",
  heroMobile:
    "A silver Sydney taxi on a city road with the Sydney Harbour Bridge behind it during the day.",
  airportFeature:
    "A Sydney taxi on the airport forecourt at dusk, with a terminal and control tower in the background.",
  serviceAirport:
    "A Sydney taxi at the airport terminal forecourt at dusk.",
  serviceLocal: "A sedan taxi on a Sydney street at night with city lights behind.",
  serviceAccessible:
    "A wheelchair-accessible taxi van with its ramp deployed for a passenger, with a driver attending on an urban street.",
  serviceCorporate:
    "A wheelchair-accessible taxi van with its ramp deployed, beside the Sydney Opera House and harbour.",
  serviceMaxi:
    "A premium sedan near the Sydney Harbour Bridge at golden hour.",
  aboutSydney:
    "The Sydney Opera House and central business district skyline across the harbour at dusk.",
  aboutSydneyNight:
    "The Sydney skyline and Harbour Bridge illuminated at night, reflected in the harbour water.",
} as const;
