/**
 * Homepage content data for the Velora redesign.
 * Copy transcribed from the approved mockups.
 */

export interface LuxeService {
  slug: string;
  title: string;
  tagline: string;
  image: string;
}

export const LUXE_SERVICES: readonly LuxeService[] = [
  { slug: "airport-transfers", title: "Airport Transfers", tagline: "Reliable and punctual airport transfers", image: "/images/services/luxe-airport.webp" },
  { slug: "corporate-travel", title: "Corporate Travel", tagline: "Executive travel for your business", image: "/images/services/luxe-corporate.webp" },
  { slug: "wedding-cars", title: "Wedding Cars", tagline: "Make your special day even better", image: "/images/services/luxe-wedding.webp" },
  { slug: "event-transfers", title: "Event Transfers", tagline: "Arrive in style at any event", image: "/images/services/luxe-event.webp" },
  { slug: "cruise-transfers", title: "Cruise Transfers", tagline: "Hassle-free cruise terminal transfers", image: "/images/services/luxe-cruise.webp" },
  { slug: "wine-tours", title: "Wine Tours", tagline: "Explore the best wineries in comfort", image: "/images/services/luxe-wine.webp" },
  { slug: "golf-transfers", title: "Golf Transfers", tagline: "Comfortable transfers to the golf course", image: "/images/services/luxe-golf.webp" },
  { slug: "long-distance-travel", title: "Long Distance Travel", tagline: "Travel across Australia in luxury", image: "/images/services/luxe-long-distance.webp" },
];

/** Lucide icon names are resolved in the component layer. */
export interface WhyChooseItem {
  icon: "chauffeur" | "car" | "flight" | "water" | "child-seat" | "clock" | "fixed-price" | "corporate";
  title: string;
  description: string;
}

export const WHY_CHOOSE_ITEMS: readonly WhyChooseItem[] = [
  { icon: "chauffeur", title: "Professional Chauffeurs", description: "Trained, licensed & background verified" },
  { icon: "car", title: "Luxury Vehicles", description: "Premium vehicles for maximum comfort" },
  { icon: "flight", title: "Flight Tracking", description: "We monitor your flight in real-time" },
  { icon: "water", title: "Complimentary Water", description: "Refreshments on every ride" },
  { icon: "child-seat", title: "Child Seats Available", description: "Safety for your little ones" },
  { icon: "clock", title: "24/7 Availability", description: "We are available around the clock" },
  { icon: "fixed-price", title: "Fixed Pricing", description: "No hidden charges, what you see is what you pay" },
  { icon: "corporate", title: "Corporate Accounts", description: "Special rates for businesses" },
];

export interface HowItWorksStep {
  title: string;
  description: string;
}

export const HOW_IT_WORKS_STEPS: readonly HowItWorksStep[] = [
  { title: "Enter Trip Details", description: "Provide pickup, drop-off, date and time" },
  { title: "Choose Vehicle", description: "Select the perfect vehicle for your ride" },
  { title: "Get Instant Quote", description: "See transparent pricing instantly" },
  { title: "Make Payment", description: "Secure online payment with multiple options" },
  { title: "Chauffeur Assigned", description: "We assign the best chauffeur for you" },
  { title: "Enjoy Your Ride", description: "Travel in comfort and arrive on time" },
];

/**
 * SAMPLE reviews — placeholders from the mockup. Replace with real customer
 * reviews before launch. The 4.9 / "1,200+ reviews" rating is also a placeholder.
 */
export interface CustomerReview {
  quote: string;
  author: string;
  rating: number;
}

export const REVIEWS_RATING = { score: 4.9, countLabel: "1,200+" } as const;

export const CUSTOMER_REVIEWS: readonly CustomerReview[] = [
  {
    quote: "Excellent service! The driver was on time, professional, and the car was immaculate. Highly recommend Velora for anyone looking for premium chauffeur services in Australia.",
    author: "James Anderson",
    rating: 5,
  },
  {
    quote: "Booked an S-Class for airport pickup. Flight was delayed but the chauffeur tracked it and was waiting when we landed. Seamless from start to finish.",
    author: "Sarah Mitchell",
    rating: 5,
  },
  {
    quote: "We use Velora for all our corporate transfers. Fixed pricing, professional drivers, and the cars are always spotless. Couldn't ask for more.",
    author: "David Chen",
    rating: 5,
  },
];
