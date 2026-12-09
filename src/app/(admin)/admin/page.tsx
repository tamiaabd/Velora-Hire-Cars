import type { Metadata } from "next";
import { SHARED_ADMIN_PORTAL_URL } from "@/features/admin/shared-portal";

export const metadata: Metadata = {
  title: "Admin | Velora Hire Cars",
  robots: {
    index: false,
    follow: false,
  },
  other: { refresh: `0; url=${SHARED_ADMIN_PORTAL_URL}` },
};

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <h1 className="text-2xl font-bold">Velora Hire Cars admin</h1>
      <a href={SHARED_ADMIN_PORTAL_URL} className="mt-4 inline-block font-semibold underline">Open the shared admin</a>
    </main>
  );
}
