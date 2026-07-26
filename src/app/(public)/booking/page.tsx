import type { Metadata } from "next";
import { BookingPublicPage } from "@/features/booking/components/booking-public-page";

export const metadata: Metadata = {
  title: "Book a Sydney taxi",
  description:
    "Complete one guided form for a Sydney local, airport, maxi or wheelchair-accessible taxi request, with a clear fare estimate.",
  alternates: { canonical: "/booking" },
};

export default function BookingPage() {
  return <BookingPublicPage />;
}
