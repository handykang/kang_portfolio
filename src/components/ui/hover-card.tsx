import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * 마우스를 올리거나, 누르거나(터치), 키보드 초점이 가면 나오는 카드.
 * 위치의 기준은 가장 가까운 relative 부모다.
 */
export function HoverCard({
  trigger,
  children,
  className,
  cardClassName,
}: {
  trigger: ReactNode;
  children: ReactNode;
  className?: string;
  cardClassName?: string;
}) {
  return (
    <span className={cn("hover-card", className)}>
      {trigger}
      <span
        data-slot="hover-card-content"
        className={cn(
          "absolute top-full z-50 mt-1.5 block rounded-lg border bg-popover p-4 text-left font-normal text-popover-foreground shadow-lg",
          cardClassName,
        )}
      >
        {children}
      </span>
    </span>
  );
}
