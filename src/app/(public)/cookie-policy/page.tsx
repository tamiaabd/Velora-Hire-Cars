import type { Metadata } from "next";
import { EditableLegalPage } from "@/features/company-content/components/editable-legal-page";

export const metadata: Metadata = {
  title: "Cookie policy | Velora Hire Cars",
  description:
    "How Velora Hire Cars uses browser storage, Google Ads consent, maps, payments, and cookie choices.",
};

export default function CookiePolicyPage() {
  return <EditableLegalPage pageKey="cookies" />;
}
