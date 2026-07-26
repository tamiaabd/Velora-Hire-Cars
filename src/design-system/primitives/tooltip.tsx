"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "@/lib/utils";

export const TooltipProvider = TooltipPrimitive.Provider;
export const TooltipRoot = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

export const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 6, ...props }, ref) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      ref={ref}
      data-ds-portal
      sideOffset={sideOffset}
      className={cn(
        "public-theme-root z-[var(--ds-z-popover)] max-w-xs rounded-[var(--ds-radius-sm)] bg-[var(--ds-color-surface-contrast)] px-3 py-2 text-xs leading-5 text-[var(--ds-color-foreground-inverse)] shadow-[var(--ds-shadow-md)] data-[state=delayed-open]:animate-[ds-overlay-in_var(--ds-motion-fast)_var(--ds-ease-enter)]",
        className,
      )}
      {...props}
    />
  </TooltipPrimitive.Portal>
));

TooltipContent.displayName = TooltipPrimitive.Content.displayName;

export interface TooltipProps {
  children: React.ReactElement;
  content: React.ReactNode;
  delayDuration?: number;
}

export function Tooltip({ children, content, delayDuration = 450 }: TooltipProps) {
  return (
    <TooltipProvider delayDuration={delayDuration}>
      <TooltipRoot>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent>{content}</TooltipContent>
      </TooltipRoot>
    </TooltipProvider>
  );
}
