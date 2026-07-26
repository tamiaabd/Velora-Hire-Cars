"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverAnchor = PopoverPrimitive.Anchor;
export const PopoverClose = PopoverPrimitive.Close;

export interface PopoverContentProps
  extends React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content> {
  showClose?: boolean;
}

export const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  PopoverContentProps
>(({ children, className, align = "center", sideOffset = 8, showClose = false, ...props }, ref) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      ref={ref}
      data-ds-portal
      align={align}
      sideOffset={sideOffset}
      className={cn(
        "public-theme-root z-[var(--ds-z-popover)] max-h-[min(28rem,var(--radix-popover-content-available-height))] w-[min(22rem,var(--radix-popover-content-available-width))] overflow-y-auto rounded-[var(--ds-radius-lg)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface-raised)] p-4 text-[var(--ds-color-foreground)] shadow-[var(--ds-shadow-lg)] outline-none data-[state=open]:animate-[ds-overlay-in_var(--ds-motion-standard)_var(--ds-ease-enter)] data-[state=closed]:animate-[ds-overlay-out_var(--ds-motion-fast)_var(--ds-ease-exit)]",
        className,
      )}
      {...props}
    >
      {children}
      {showClose ? (
        <PopoverPrimitive.Close
          aria-label="Close"
          className="absolute right-2 top-2 inline-flex h-9 w-9 items-center justify-center rounded-[var(--ds-radius-md)] text-[var(--ds-color-foreground-muted)] outline-none hover:bg-[var(--ds-color-surface-interactive)] focus-visible:shadow-[var(--ds-shadow-focus)]"
        >
          <X aria-hidden className="h-4 w-4" />
        </PopoverPrimitive.Close>
      ) : null}
    </PopoverPrimitive.Content>
  </PopoverPrimitive.Portal>
));

PopoverContent.displayName = PopoverPrimitive.Content.displayName;
