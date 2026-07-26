import type { MetadataRoute } from "next";
import { businessInfo } from "@/features/company-content/business-info";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/dev/"],
    },
    sitemap: `https://${businessInfo.domain}/sitemap.xml`,
    host: `https://${businessInfo.domain}`,
  };
}
