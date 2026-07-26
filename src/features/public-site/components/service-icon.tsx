import {
  Accessibility,
  Baby,
  BriefcaseBusiness,
  CarFront,
  Headphones,
  MapPinned,
  Plane,
  ReceiptText,
  Route,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ServiceIcon as ServiceIconName } from "@/features/company-content/types";

const SERVICE_ICONS: Record<ServiceIconName, LucideIcon> = {
  airport: Plane,
  fare: ReceiptText,
  route: Route,
  dispatch: Headphones,
  passengers: Baby,
  local: CarFront,
  maxi: Users,
  accessible: Accessibility,
  corporate: BriefcaseBusiness,
};

interface ServiceIconProps {
  className?: string;
  name: ServiceIconName;
}

export function ServiceIcon({ className, name }: ServiceIconProps) {
  const Icon = SERVICE_ICONS[name] ?? MapPinned;

  return <Icon aria-hidden="true" className={className} />;
}
