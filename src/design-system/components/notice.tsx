import * as React from "react";
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const noticeVariants = cva("rounded-[var(--ds-radius-lg)] border p-4", {
  variants: {
    tone: {
      info: "border-[var(--ds-color-border)] bg-[var(--ds-color-accent-soft)] text-[var(--ds-color-foreground)]",
      success:
        "border-[color-mix(in_srgb,var(--ds-color-success)_35%,transparent)] bg-[var(--ds-color-success-soft)] text-[var(--ds-color-success)]",
      warning:
        "border-[color-mix(in_srgb,var(--ds-color-warning)_35%,transparent)] bg-[var(--ds-color-warning-soft)] text-[var(--ds-color-warning)]",
      danger:
        "border-[color-mix(in_srgb,var(--ds-color-danger)_35%,transparent)] bg-[var(--ds-color-danger-soft)] text-[var(--ds-color-danger)]",
    },
  },
  defaultVariants: { tone: "info" },
});

const noticeIcons = {
  info: Info,
  success: CheckCircle2,
  warning: TriangleAlert,
  danger: AlertCircle,
};

export interface NoticeProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof noticeVariants> {
  title?: React.ReactNode;
  actions?: React.ReactNode;
  live?: "polite" | "assertive" | "off";
}

export function Notice({
  children,
  className,
  title,
  tone = "info",
  actions,
  live = "off",
  ...props
}: NoticeProps) {
  const NoticeIcon = noticeIcons[tone ?? "info"];
  return (
    <div
      className={cn(noticeVariants({ tone }), className)}
      role={tone === "danger" ? "alert" : "status"}
      aria-live={live}
      {...props}
    >
      <div className="flex items-start gap-3">
        <NoticeIcon aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />
        <div className="min-w-0 flex-1">
          {title ? <p className="font-semibold leading-5">{title}</p> : null}
          <div className={cn("text-sm leading-6", title && "mt-1")}>{children}</div>
          {actions ? <div className="mt-3 flex flex-wrap gap-2">{actions}</div> : null}
        </div>
      </div>
    </div>
  );
}
