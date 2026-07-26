import { BOOKING_VEHICLE_OPTIONS } from "@/features/booking/domain/booking-options";
import {
  createHomepageContentViewModel,
  type HomepageContentViewModel,
  type HomepageOperationalRow,
  type HomepageServiceViewModel,
} from "@/features/company-content/presentation/homepage-view-model";
import type { CompanyWebsiteContent } from "@/features/company-content/types";

export type { HomepageOperationalRow, HomepageServiceViewModel };

export interface HomepageSuitabilityOption {
  detail: string;
  label: string;
  name: string;
  passengerGuidance: string;
  requiresDispatchConfirmation: boolean;
}

export interface HomepageViewModel extends HomepageContentViewModel {
  suitability: HomepageSuitabilityOption[];
}

export function createHomepageViewModel(website: CompanyWebsiteContent): HomepageViewModel {
  const content = createHomepageContentViewModel(website);

  return {
    ...content,
    suitability: BOOKING_VEHICLE_OPTIONS.map((option) => ({
      detail: option.detail,
      label: option.label,
      name: option.name,
      passengerGuidance: option.passengerGuidance,
      requiresDispatchConfirmation: option.requiresDispatchConfirmation,
    })),
  };
}
