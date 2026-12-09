import type { Metadata } from "next";
import { EditableLegalPage } from "@/features/company-content/components/editable-legal-page";

export const metadata: Metadata = {
  title: "Payment policy",
  description:
    "Online Stripe authorization, pay-to-driver, Cabcharge, payment timing, cancellation, and payment security.",
  alternates: { canonical: "/payment-policy" },
};

export default function PaymentPolicyPage() {
  return <EditableLegalPage pageKey="payment" />;
}
