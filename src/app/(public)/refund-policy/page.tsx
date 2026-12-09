import type { Metadata } from "next";
import { EditableLegalPage } from "@/features/company-content/components/editable-legal-page";

export const metadata: Metadata = {
  title: "Refund policy",
  description:
    "Refund policy for Velora Hire Cars bookings — released card authorizations and how to request a refund.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  return <EditableLegalPage pageKey="refund" />;
}
