"use client";

import * as React from "react";
import { Menu, MessageCircle } from "lucide-react";
import { ButtonLink, Dialog, DialogContent, DialogTitle, DialogTrigger, IconButton, PublicLink } from "../primitives";
import { BrandLogo } from "../foundations";

export interface PublicNavigationItem {
  label: string;
  href: string;
}

export interface MobileNavigationProps {
  brandName: string;
  navigation?: readonly PublicNavigationItem[];
  whatsappHref?: string;
  bookingHref?: string;
  bookingLabel?: string;
  onBookingClick?: React.MouseEventHandler<HTMLAnchorElement>;
  onWhatsAppClick?: React.MouseEventHandler<HTMLAnchorElement>;
  actions?: React.ReactNode;
}

export function MobileNavigation({
  brandName,
  navigation = [],
  whatsappHref,
  bookingHref = "/booking",
  bookingLabel = "Book now",
  onBookingClick,
  onWhatsAppClick,
  actions,
}: MobileNavigationProps) {
  const [open, setOpen] = React.useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <IconButton icon={Menu} label="Open navigation" variant="ghost" />
      </DialogTrigger>
      <DialogContent className="left-auto right-0 top-0 h-dvh max-h-dvh w-[min(24rem,calc(100%-1rem))] max-w-none translate-x-0 translate-y-0 rounded-none rounded-l-[var(--ds-radius-xl)] p-6">
        <DialogTitle className="pr-10">
          <BrandLogo size={28.8} alt={brandName} />
        </DialogTitle>
        <nav aria-label="Mobile navigation" className="mt-4">
          <ul className="grid gap-1">
            {navigation.map((item) => (
              <li key={`${item.href}-${item.label}`}>
                <PublicLink
                  href={item.href}
                  variant="navigation"
                  onClick={() => setOpen(false)}
                  className="w-full justify-between px-2 text-base font-medium"
                >
                  {item.label}
                </PublicLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto grid gap-3 border-t border-[var(--ds-color-border)] pt-5">
          {whatsappHref ? (
            <ButtonLink
              href={whatsappHref}
              target="_blank"
              variant="outline"
              onClick={(event) => {
                onWhatsAppClick?.(event);
                setOpen(false);
              }}
            >
              <MessageCircle aria-hidden className="h-4 w-4 text-[var(--ds-color-gold)]" />
              WhatsApp
            </ButtonLink>
          ) : null}
          <ButtonLink
            href={bookingHref}
            onClick={(event) => {
              onBookingClick?.(event);
              setOpen(false);
            }}
          >
            {bookingLabel}
          </ButtonLink>
          {actions}
        </div>
      </DialogContent>
    </Dialog>
  );
}
