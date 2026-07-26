import * as React from "react";
import { cn } from "@/lib/utils";
import { MarketingContainer } from "./marketing-container";

export interface BookingLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  introduction?: React.ReactNode;
  sectionNavigation?: React.ReactNode;
  errors?: React.ReactNode;
  composer: React.ReactNode;
  itinerary: React.ReactNode;
}

export function BookingLayout({
  introduction,
  sectionNavigation,
  errors,
  composer,
  itinerary,
  className,
  ...props
}: BookingLayoutProps) {
  return (
    <div className={cn("py-10 sm:py-14", className)} {...props}>
      <MarketingContainer>
        {introduction}
        {sectionNavigation ? <div className="mt-6">{sectionNavigation}</div> : null}
        {errors ? <div className="mt-6">{errors}</div> : null}
        <div className="mt-8 grid min-w-0 gap-8 xl:grid-cols-[minmax(0,1.55fr)_minmax(20rem,0.85fr)] xl:items-start">
          <div className="grid min-w-0 gap-6">{composer}</div>
          <div className="min-w-0">{itinerary}</div>
        </div>
      </MarketingContainer>
    </div>
  );
}
