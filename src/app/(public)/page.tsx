import type { Metadata } from "next";
import { LegacyBookingReturnBridge } from "@/features/booking/components/legacy-booking-return-bridge";
import { PublicHomepage } from "@/features/public-site";

export const metadata: Metadata = {
  title: { absolute: "Velora Hire Cars" },
  description:
    "Premium chauffeur and luxury hire cars across Australia.",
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
