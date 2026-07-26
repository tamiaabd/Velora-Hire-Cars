import type { Metadata } from "next";
import { EditableLegalPage } from "@/features/company-content/components/editable-legal-page";

export const metadata: Metadata = {
  title: "Refund policy | Velora Hire Cars",
  description:
    "Refund policy for Velora Hire Cars bookings — released card authorizations and how to request a refund.",
};

export default function RefundPolicyPage() {
  return <EditableLegalPage pageKey="refund" />;
}
