const configuredBusinessEmail = process.env.NEXT_PUBLIC_BUSINESS_EMAIL?.trim();
const configuredBusinessDomain = process.env.NEXT_PUBLIC_BUSINESS_DOMAIN?.trim();
const configuredWhatsAppUrl = process.env.NEXT_PUBLIC_BUSINESS_WHATSAPP_URL?.trim();

export const businessInfo = {
  name: "Velora Hire Cars",
  email: configuredBusinessEmail || "info@velorachauffeurhirecars.com.au",
  // Booking, payment, refund, and fare enquiries.
  bookingEmail: "book@velorachauffeurhirecars.com.au",
  // Privacy, cookies, and legal/compliance enquiries.
  complianceEmail: "compliance@velorachauffeurhirecars.com.au",
  // Driver behaviour and safety reports.
  reportEmail: "report@velorachauffeurhirecars.com.au",
  // Owner-supplied business mobile, also used for WhatsApp (9 December 2026).
  phone: "+61498374409",
  phoneDisplay: "0498 374 409",
  whatsappUrl: configuredWhatsAppUrl || "https://wa.me/61498374409",
  // Do not publish a partial or placeholder ABN. Add the verified 11-digit ABN here.
  abn: "",
  bspLicenceNumber: "BSP-449254",
  bspLicenceStatement: "Point to Point Transport (NSW) Licensed Booking Service Provider",
  // Legal entity behind the trading name — matches the public ABN record (sole trader ULLAH, HAFIZ ASAD).
  // Shown next to the ABN so the site is openly consistent with the ABN lookup (identity-verification safety).
  // Once "Northern Silver Vehicle Sydney" is registered as a business name with ASIC, keep this too.
  operator: "Hafiz Asad Ullah",
  address: "NSW 2179, Australia",
  addressParts: {
    // Street + suburb intentionally blank: the public ABN record only shows "NSW 2179".
    // Fill street/locality (Austral or Leppington) with the real registered address when available.
    street: "",
    locality: "",
    region: "NSW",
    postalCode: "2179",
    country: "AU",
  },
  serviceArea: "Sydney NSW, Australia",
  domain: configuredBusinessDomain || "example.com",
};

export const legalLinks = [
  { href: "/about-us", label: "About us" },
  { href: "/contact-us", label: "Contact us" },
  { href: "/privacy-policy", label: "Privacy policy" },
  { href: "/fare-policy", label: "Fare pricing policy" },
  { href: "/payment-policy", label: "Payment policy" },
  { href: "/cookie-policy", label: "Cookie policy" },
  { href: "/terms-and-conditions", label: "Terms and conditions" },
  { href: "/refund-policy", label: "Refund policy" },
  { href: "/cancellation-policy", label: "Cancellation policy" },
  { href: "/driver-behaviour-report", label: "Driver behaviour report" },
];
