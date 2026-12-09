import type { Metadata, Viewport } from "next";
import { businessInfo } from "@/features/company-content/business-info";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(`https://${businessInfo.domain}`),
  title: {
    default: "Velora Hire Cars",
    template: "%s | Velora Hire Cars",
  },
  description:
    "Chauffeur-driven luxury cars in Sydney for airport transfers, corporate travel, weddings and events.",
  icons: {
    icon: [
      { url: "/favicon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon.png", type: "image/png", sizes: "64x64" },
    ],
    apple: [{ url: "/favicon-180.png", type: "image/png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Velora Hire Cars",
  },
  openGraph: {
    type: "website",
    siteName: businessInfo.name,
    title: "Velora Hire Cars",
    description:
      "Chauffeur-driven luxury cars in Sydney for airport transfers, corporate travel, weddings and events.",
    images: [{ url: "/images/og-share.jpg", width: 1200, height: 630, alt: "Velora Hire Cars" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Velora Hire Cars",
    description:
      "Chauffeur-driven luxury cars in Sydney for airport transfers, corporate travel, weddings and events.",
    images: ["/images/og-share.jpg"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-AU" suppressHydrationWarning>
      <head>
        <meta name="theme-color" data-public-theme-color content="#F6F3EC" />
      </head>
      <body>{children}</body>
    </html>
  );
}
