import type { Metadata } from "next";
import { EditableLegalPage } from "@/features/company-content/components/editable-legal-page";

export const metadata: Metadata = {
  title: "Terms and conditions",
  description: "Terms and conditions for Velora Hire Cars bookings and website use.",
  alternates: { canonical: "/terms-and-conditions" },
};

export default function TermsAndConditionsPage() {
  return <EditableLegalPage pageKey="terms" />;
}
