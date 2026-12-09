import type { Metadata } from "next";
import { EditableLegalPage } from "@/features/company-content/components/editable-legal-page";

export const metadata: Metadata = {
  title: "Cookie policy",
  description:
    "How Velora Hire Cars uses browser storage, Google Ads consent, maps, payments, and cookie choices.",
  alternates: { canonical: "/cookie-policy" },
};

export default function CookiePolicyPage() {
  return <EditableLegalPage pageKey="cookies" />;
}
