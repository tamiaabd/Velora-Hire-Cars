import type { Metadata } from "next";
import { EditableLegalPage } from "@/features/company-content/components/editable-legal-page";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Velora Hire Cars is a licensed NSW booking service for chauffeur-driven cars in Sydney. Read our business details, service area and how bookings are confirmed.",
  alternates: { canonical: "/about-us" },
};

export default function AboutUsPage() {
  return <EditableLegalPage pageKey="about" />;
}
