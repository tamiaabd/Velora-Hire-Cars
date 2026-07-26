import * as React from "react";
import NextLink, { type LinkProps as NextLinkProps } from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { buttonVariants } from "./button";

export const linkVariants = cva(
  "inline-flex min-h-[var(--ds-touch-target)] items-center gap-2 rounded-[var(--ds-radius-sm)] font-semibold underline-offset-4 transition-colors duration-[var(--ds-motion-fast)] focus-visible:outline-none focus-visible:shadow-[var(--ds-shadow-focus)]",
  {
    variants: {
      variant: {
        default: "text-[var(--ds-color-accent)] hover:text-[var(--ds-color-accent-hover)] hover:underline",
        subtle: "text-[var(--ds-color-foreground-muted)] hover:text-[var(--ds-color-foreground)]",
        navigation: "text-[color-mix(in_srgb,var(--ds-color-foreground)_78%,transparent)] hover:text-[var(--ds-color-accent)]",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface PublicLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">,
    Pick<NextLinkProps, "href" | "replace" | "scroll" | "prefetch">,
    VariantProps<typeof linkVariants> {}

export const PublicLink = React.forwardRef<HTMLAnchorElement, PublicLinkProps>(
  ({ className, variant, rel, target, ...props }, ref) => (
    <NextLink
      ref={ref}
      className={cn(linkVariants({ variant }), className)}
      rel={rel ?? (target === "_blank" ? "noreferrer" : undefined)}
      target={target}
      {...props}
    />
  ),
);

PublicLink.displayName = "PublicLink";

export interface ButtonLinkProps
  extends Omit<PublicLinkProps, "variant">,
    VariantProps<typeof buttonVariants> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "quiet" | "surface" | "danger";
}

export const ButtonLink = React.forwardRef<HTMLAnchorElement, ButtonLinkProps>(
  ({ className, shape, size, variant, rel, target, ...props }, ref) => (
    <NextLink
      ref={ref}
      className={cn(buttonVariants({ shape, size, variant }), className)}
      rel={rel ?? (target === "_blank" ? "noreferrer" : undefined)}
      target={target}
      {...props}
    />
  ),
);

ButtonLink.displayName = "ButtonLink";
