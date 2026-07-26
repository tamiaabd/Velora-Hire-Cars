import type { MetadataRoute } from "next";
import { businessInfo } from "@/features/company-content/business-info";

export const dynamic = "force-static";

const publicRoutes = [
  "",
  "/booking",
  "/fleet",
  "/about-us",
  "/contact-us",
  "/privacy-policy",
  "/fare-policy",
  "/payment-policy",
  "/cookie-policy",
  "/terms-and-conditions",
  "/refund-policy",
  "/cancellation-policy",
  "/driver-behaviour-report",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = `https://${businessInfo.domain}`;

  return publicRoutes.map((route, index) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: index < 2 ? "weekly" : "monthly",
    priority: index === 0 ? 1 : index === 1 ? 0.95 : 0.55,
  }));
}
