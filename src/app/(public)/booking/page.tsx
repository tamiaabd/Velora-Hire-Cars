import type { Metadata } from "next";
import { BookingPublicPage } from "@/features/booking/components/booking-public-page";

export const metadata: Metadata = {
  title: "Book a Chauffeur in Sydney",
  description:
    "Book a chauffeur-driven car in Sydney. Choose an executive sedan, first class sedan, luxury people mover or minibus, see your fare estimate and send a request.",
  alternates: { canonical: "/booking" },
};

export default function BookingPage() {
  return <BookingPublicPage />;
}
