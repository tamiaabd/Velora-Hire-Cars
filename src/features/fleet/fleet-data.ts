/**
 * Showcase fleet data for the Velora redesign.
 *
 * DISPLAY ONLY — these vehicles are a marketing showcase (homepage carousel +
 * /fleet grid). The booking flow keeps its own vehicle options in
 * `src/features/booking/domain/booking-options.ts`.
 *
 * `priceFrom` values are PLACEHOLDERS pending real rates from the business.
 * Vehicle photos come from scripts/slice-fleet-grid.mjs (needs
 * assets/fleet-grid.png); until then the files under /images/fleet/01..24
 * do not exist and cards render a fallback.
 */

export interface FleetVehicle {
  /** 1-based position matching the fleet grid mockup. */
  id: number;
  slug: string;
  name: string;
  category: string;
  passengers: number;
  luggage: number;
  /** Placeholder hourly rate display, e.g. 120 → "From $120/hour". */
  priceFrom: number;
  image: string;
  popular?: boolean;
}

export const FLEET_VEHICLES: readonly FleetVehicle[] = [
  { id: 1, slug: "lexus-es-300h", name: "Lexus ES 300h", category: "Executive Sedan / Airport Transfers", passengers: 3, luggage: 2, priceFrom: 90, image: "/images/fleet/01-lexus-es-300h.webp" },
  { id: 2, slug: "genesis-g80", name: "Genesis G80", category: "Premium Executive Sedan", passengers: 3, luggage: 2, priceFrom: 95, image: "/images/fleet/02-genesis-g80.webp" },
  { id: 3, slug: "genesis-g90", name: "Genesis G90", category: "Luxury VIP Sedan", passengers: 3, luggage: 2, priceFrom: 110, image: "/images/fleet/03-genesis-g90.webp" },
  { id: 4, slug: "hyundai-palisade", name: "Hyundai Palisade", category: "Premium 7/8-Seater SUV", passengers: 7, luggage: 4, priceFrom: 100, image: "/images/fleet/04-hyundai-palisade.webp" },
  { id: 5, slug: "kia-carnival", name: "Kia Carnival", category: "Premium 7/8-Seater People Mover", passengers: 7, luggage: 4, priceFrom: 100, image: "/images/fleet/05-kia-carnival.webp" },
  { id: 6, slug: "mercedes-benz-e-class", name: "Mercedes-Benz E-Class", category: "Premium Executive Sedan", passengers: 3, luggage: 2, priceFrom: 100, image: "/images/fleet/06-mercedes-benz-e-class.webp" },
  { id: 7, slug: "mercedes-benz-s-class", name: "Mercedes-Benz S-Class", category: "VIP Luxury Sedan", passengers: 3, luggage: 2, priceFrom: 120, image: "/images/fleet/07-mercedes-benz-s-class.webp", popular: true },
  { id: 8, slug: "mercedes-benz-v-class", name: "Mercedes-Benz V-Class", category: "Luxury Group / VIP People Mover", passengers: 6, luggage: 6, priceFrom: 140, image: "/images/fleet/08-mercedes-benz-v-class.webp" },
  { id: 9, slug: "bmw-5-series", name: "BMW 5 Series", category: "Executive Luxury Sedan", passengers: 3, luggage: 2, priceFrom: 100, image: "/images/fleet/09-bmw-5-series.webp" },
  { id: 10, slug: "bmw-7-series", name: "BMW 7 Series", category: "Executive Luxury / VIP Sedan", passengers: 3, luggage: 2, priceFrom: 110, image: "/images/fleet/10-bmw-7-series.webp" },
  { id: 11, slug: "bmw-x7", name: "BMW X7", category: "Premium Luxury SUV", passengers: 6, luggage: 4, priceFrom: 130, image: "/images/fleet/11-bmw-x7.webp" },
  { id: 12, slug: "mercedes-benz-gls", name: "Mercedes-Benz GLS", category: "Luxury VIP SUV", passengers: 6, luggage: 4, priceFrom: 130, image: "/images/fleet/12-mercedes-benz-gls.webp" },
  { id: 13, slug: "audi-a6", name: "Audi A6", category: "Executive Luxury Sedan", passengers: 3, luggage: 2, priceFrom: 100, image: "/images/fleet/13-audi-a6.webp" },
  { id: 14, slug: "audi-a8", name: "Audi A8", category: "Premium VIP Sedan", passengers: 3, luggage: 2, priceFrom: 115, image: "/images/fleet/14-audi-a8.webp" },
  { id: 15, slug: "audi-q8", name: "Audi Q8", category: "Luxury SUV", passengers: 5, luggage: 3, priceFrom: 125, image: "/images/fleet/15-audi-q8.webp" },
  { id: 16, slug: "range-rover-sport", name: "Range Rover Sport", category: "Premium Luxury SUV", passengers: 5, luggage: 3, priceFrom: 140, image: "/images/fleet/16-range-rover-sport.webp" },
  { id: 17, slug: "range-rover-autobiography", name: "Range Rover Autobiography", category: "Ultra-Premium Luxury SUV", passengers: 4, luggage: 3, priceFrom: 180, image: "/images/fleet/17-range-rover-autobiography.webp" },
  { id: 18, slug: "porsche-panamera", name: "Porsche Panamera", category: "Luxury Performance Sedan", passengers: 4, luggage: 2, priceFrom: 160, image: "/images/fleet/18-porsche-panamera.webp" },
  { id: 19, slug: "porsche-cayenne", name: "Porsche Cayenne", category: "Luxury Performance SUV", passengers: 5, luggage: 3, priceFrom: 150, image: "/images/fleet/19-porsche-cayenne.webp" },
  { id: 20, slug: "maserati-quattroporte", name: "Maserati Quattroporte", category: "Italian Luxury Sedan", passengers: 3, luggage: 2, priceFrom: 160, image: "/images/fleet/20-maserati-quattroporte.webp" },
  { id: 21, slug: "bentley-flying-spur", name: "Bentley Flying Spur", category: "Ultra-Luxury Sedan", passengers: 3, luggage: 2, priceFrom: 250, image: "/images/fleet/21-bentley-flying-spur.webp" },
  { id: 22, slug: "bentley-bentayga", name: "Bentley Bentayga", category: "Ultra-Luxury SUV", passengers: 4, luggage: 3, priceFrom: 260, image: "/images/fleet/22-bentley-bentayga.webp" },
  { id: 23, slug: "rolls-royce-ghost", name: "Rolls-Royce Ghost", category: "Ultra-Luxury VIP Sedan", passengers: 3, luggage: 2, priceFrom: 350, image: "/images/fleet/23-rolls-royce-ghost.webp" },
  { id: 24, slug: "rolls-royce-cullinan", name: "Rolls-Royce Cullinan", category: "Ultra-Luxury VIP SUV", passengers: 4, luggage: 4, priceFrom: 380, image: "/images/fleet/24-rolls-royce-cullinan.webp" },
];

/** Featured carousel entries shown on the homepage ("Our Luxury Fleet"). */
export interface FeaturedFleetVehicle {
  name: string;
  passengers: number;
  luggage: number;
  priceFrom: number;
  image: string;
  popular?: boolean;
}

export const FEATURED_FLEET: readonly FeaturedFleetVehicle[] = [
  { name: "Mercedes S-Class", passengers: 3, luggage: 2, priceFrom: 120, image: "/images/fleet/featured-s-class.webp", popular: true },
  { name: "BMW 7 Series", passengers: 3, luggage: 2, priceFrom: 110, image: "/images/fleet/featured-7-series.webp" },
  { name: "Mercedes V-Class", passengers: 6, luggage: 6, priceFrom: 140, image: "/images/fleet/featured-v-class.webp" },
  { name: "Luxury SUV", passengers: 5, luggage: 3, priceFrom: 130, image: "/images/fleet/featured-luxury-suv.webp" },
  { name: "Executive Sedan", passengers: 3, luggage: 2, priceFrom: 90, image: "/images/fleet/featured-executive-sedan.webp" },
];
