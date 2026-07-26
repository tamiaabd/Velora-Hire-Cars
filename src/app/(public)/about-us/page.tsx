import type { Metadata } from "next";
import { EditableLegalPage } from "@/features/company-content/components/editable-legal-page";

export const metadata: Metadata = {
  title: "About us | Velora Hire Cars",
  description: "About Velora Hire Cars chauffeur bookings and service area.",
};

export default function AboutUsPage() {
  return <EditableLegalPage pageKey="about" />;
}
