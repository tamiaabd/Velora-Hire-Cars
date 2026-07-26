import type { Metadata } from "next";
import { EditableLegalPage } from "@/features/company-content/components/editable-legal-page";

export const metadata: Metadata = {
  title: "Driver behaviour report | Velora Hire Cars",
  description:
    "How to report driver conduct, safety concerns, or service complaints for Velora Hire Cars bookings.",
};

export default function DriverBehaviourReportPage() {
  return <EditableLegalPage pageKey="driverBehaviour" />;
}
