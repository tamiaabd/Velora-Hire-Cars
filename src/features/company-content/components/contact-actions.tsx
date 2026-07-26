"use client";

import { Mail, Phone } from "lucide-react";
import { businessInfo } from "@/features/company-content/business-info";
import { trackContactConversion } from "@/lib/google-ads";
import { trackWebsiteCallClick } from "@/features/analytics/client";
import { ButtonLink } from "@/design-system/primitives";

export function ContactActions() {
  function handleWebsiteCall() {
    trackContactConversion();
    trackWebsiteCallClick();
  }

  return (
    <div className="flex flex-wrap gap-3">
      <ButtonLink href={`tel:${businessInfo.phone}`} onClick={handleWebsiteCall}>
        <Phone className="h-4 w-4" aria-hidden="true" /> Call {businessInfo.phoneDisplay}
      </ButtonLink>
      <ButtonLink href={`mailto:${businessInfo.email}`} variant="outline" onClick={trackContactConversion}>
        <Mail className="h-4 w-4" aria-hidden="true" /> Email us
      </ButtonLink>
    </div>
  );
}
