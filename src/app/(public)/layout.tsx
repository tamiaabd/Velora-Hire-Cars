import { IBM_Plex_Sans, Newsreader } from "next/font/google";
import { AnalyticsProvider } from "@/app/analytics-provider";
import { ConsentBanner } from "@/app/consent-banner";
import { GoogleAdsLoader } from "@/app/google-ads-loader";
import { businessInfo } from "@/features/company-content/business-info";
import { InitialThemeScript } from "@/design-system/foundations/initial-theme-script";
import { PublicThemeProvider } from "@/design-system/foundations/public-theme-provider";
import "@/design-system/foundations/public-styles.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans",
  display: "swap",
});

const postalAddress = {
  "@type": "PostalAddress",
  ...(businessInfo.addressParts.street ? { streetAddress: businessInfo.addressParts.street } : {}),
  ...(businessInfo.addressParts.locality ? { addressLocality: businessInfo.addressParts.locality } : {}),
  addressRegion: businessInfo.addressParts.region,
  postalCode: businessInfo.addressParts.postalCode,
  addressCountry: businessInfo.addressParts.country,
};

const taxiServiceJsonLd = {
  "@context": "https://schema.org",
  "@type": "TaxiService",
  name: businessInfo.name,
  url: `https://${businessInfo.domain}`,
  telephone: businessInfo.phoneDisplay,
  areaServed: { "@type": "City", name: "Sydney" },
  provider: {
    "@type": "LocalBusiness",
    name: businessInfo.name,
    telephone: businessInfo.phoneDisplay,
    email: businessInfo.email,
    address: postalAddress,
  },
};

export default function PublicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <InitialThemeScript />
      <PublicThemeProvider className={`${newsreader.variable} ${ibmPlexSans.variable}`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(taxiServiceJsonLd) }}
        />
        <GoogleAdsLoader />
        <AnalyticsProvider />
        <ConsentBanner />
        {children}
      </PublicThemeProvider>
    </>
  );
}
