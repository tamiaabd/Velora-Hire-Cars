import type { Metadata } from "next";
import { notFound } from "next/navigation";

const isDevelopment = process.env.NODE_ENV === "development";

// In production this route resolves to not-found(); keep its metadata non-revealing
// (no "design system" title) so the 404 does not disclose that the route exists.
export const metadata: Metadata = isDevelopment
  ? { title: "Public design system", robots: { index: false, follow: false } }
  : { robots: { index: false, follow: false } };

export default async function DesignSystemPage() {
  if (!isDevelopment) notFound();

  const { DesignSystemShowcase } = await import("@/design-system/showcase");
  return <DesignSystemShowcase />;
}
