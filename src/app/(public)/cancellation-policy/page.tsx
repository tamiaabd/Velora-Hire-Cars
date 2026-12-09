import type { Metadata } from "next";
import { EditableLegalPage } from "@/features/company-content/components/editable-legal-page";

export const metadata: Metadata = {
  title: "Cancellation policy",
  description:
    "Cancellation policy for Velora Hire Cars bookings — how and when you can cancel a booking request.",
  alternates: { canonical: "/cancellation-policy" },
};

export default function CancellationPolicyPage() {
  return <EditableLegalPage pageKey="cancellation" />;
}
