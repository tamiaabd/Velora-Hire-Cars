import type { Metadata } from "next";
import { EditableLegalPage } from "@/features/company-content/components/editable-legal-page";

export const metadata: Metadata = {
  title: "Fare pricing policy",
  description:
    "How Velora dispatch confirms fares and handles trip changes and additional charges.",
  alternates: { canonical: "/fare-policy" },
};

export default function FarePolicyPage() {
  return <EditableLegalPage pageKey="fare" />;
}
