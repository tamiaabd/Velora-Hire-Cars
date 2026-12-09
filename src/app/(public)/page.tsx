import type { Metadata } from "next";
import { LegacyBookingReturnBridge } from "@/features/booking/components/legacy-booking-return-bridge";
import { PublicHomepage } from "@/features/public-site";

export const metadata: Metadata = {
  title: { absolute: "Chauffeur & Luxury Hire Cars Sydney | Velora Hire Cars" },
  description:
    "Book a chauffeur-driven luxury car in Sydney for airport transfers, corporate travel, weddings and events. See your fare estimate and send your request online.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <LegacyBookingReturnBridge />
      <PublicHomepage />
    </>
  );
}
