import type { Metadata } from "next";
import { EditableLegalPage } from "@/features/company-content/components/editable-legal-page";

export const metadata: Metadata = {
  title: "Fare pricing policy | Velora Hire Cars",
  description:
    "Transparent fare calculation, airport minimums, night pricing, fixed fares, estimates, and possible additional charges.",
};

export default function FarePolicyPage() {
  return <EditableLegalPage pageKey="fare" />;
}
