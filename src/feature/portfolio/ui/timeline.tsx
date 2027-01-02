import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Career 와 Experience 가 같이 쓰는 세로선 */
export function Timeline({ children }: { children: ReactNode }) {
  return <ol className="flex flex-col">{children}</ol>;
}

export function TimelineItem({
  current,
  dotClassName,
  className,
  children,
  ...props
}: {
  current: boolean;
  /** 첫 줄 높이에 맞춘 점의 세로 위치 (top-*) */
  dotClassName: string;
  className: string;
  children: ReactNode;
  "aria-labelledby"?: string;
}) {
  return (
    <li
      className="group/item relative grid grid-cols-[20px_1fr] gap-x-4 sm:grid-cols-[24px_1fr] sm:gap-x-6"
      {...props}
    >
      <div aria-hidden="true" className="relative">
        {/* 첫 항목은 점에서 시작하고 마지막 항목은 점에서 끝난다 */}
        <span
          className={cn(
            "absolute bottom-0 left-1/2 w-px -translate-x-1/2 bg-border group-last/item:hidden",
            dotClassName,
          )}
        />
        <span
          className={cn(
            "absolute left-1/2 h-0 w-px -translate-x-1/2 group-first/item:hidden",
            dotClassName,
          )}
        >
          <span className="absolute bottom-0 h-8 w-px bg-border" />
        </span>
        <span
          className={cn(
            "absolute left-1/2 size-2.5 -translate-1/2 rounded-full",
            dotClassName,
            current
              ? "bg-primary ring-4 ring-primary/20"
              : "border-2 border-primary/70 bg-background ring-4 ring-background",
          )}
        />
      </div>
      <div className={cn("min-w-0 group-last/item:pb-0", className)}>
        {children}
      </div>
    </li>
  );
}
