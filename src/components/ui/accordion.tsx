import type { LucideIcon } from "lucide-react";
import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function AccordionItem({
  icon: Icon,
  title,
  defaultOpen = false,
  className,
  children,
}: {
  icon: LucideIcon;
  title: string;
  defaultOpen?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <details
      open={defaultOpen}
      data-slot="accordion-item"
      className="accordion group mt-3 overflow-hidden rounded-xl border border-border/80 bg-card shadow-[var(--shadow-card)] first:mt-0"
    >
      <summary
        data-slot="accordion-trigger"
        className="flex cursor-pointer list-none items-center gap-3 rounded-xl p-4 outline-none transition-colors hover:bg-muted/40 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset [&::-webkit-details-marker]:hidden"
      >
        <Icon className="size-4 text-muted-foreground" />
        <h3 className="flex-1 text-base font-semibold">{title}</h3>
        <span
          aria-hidden="true"
          className="relative size-4 text-muted-foreground"
        >
          <Plus className="absolute size-4 transition-[rotate,opacity] duration-200 group-open:rotate-90 group-open:opacity-0" />
          <span className="absolute top-1/2 left-1/2 h-0.5 w-2.5 -translate-1/2 rounded-full bg-current opacity-0 transition-opacity duration-200 group-open:opacity-100" />
        </span>
      </summary>
      <div className={cn("px-6 pb-4 text-sm", className)}>{children}</div>
    </details>
  );
}
