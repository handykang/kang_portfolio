import type * as React from "react";
import { cn } from "@/lib/utils";

export function CardBadge({
  children,
  className,
  variant = "section",
}: {
  children: React.ReactNode;
  className?: string;
  variant?: "title" | "section";
}) {
  return (
    <span
      className={cn(
        "absolute rounded-md border border-border bg-card font-semibold text-muted-foreground",
        variant === "title"
          ? "-top-3 left-6 px-3 py-1 text-sm tracking-wide text-foreground"
          : "-top-2.5 left-6 px-2 py-0.5 text-[11px] uppercase tracking-[0.14em]",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Card({
  className,
  badgeTitle,
  children,
  ...props
}: React.ComponentProps<"div"> & { badgeTitle?: string }) {
  return (
    <div
      data-slot="card"
      className={cn(
        "relative flex flex-col gap-3 rounded-xl border border-border/80 bg-card py-6 text-card-foreground shadow-[var(--shadow-card)]",
        badgeTitle && "pt-9",
        className,
      )}
      {...props}
    >
      {badgeTitle ? <CardBadge variant="title">{badgeTitle}</CardBadge> : null}
      {children}
    </div>
  );
}
