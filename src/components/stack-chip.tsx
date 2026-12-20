"use client";

import Image from "next/image";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type StackChipProps = {
  stackList: string[];
  size?: number;
  max?: number; // default 5
  variant?: "default" | "compact";
  className?: string;
};

export function StackChip({
  stackList,
  size,
  max = 5,
  variant = "default",
  className,
}: StackChipProps) {
  const isCompact = variant === "compact";
  const iconSize = size ?? (isCompact ? 14 : 20);
  const items = stackList.slice(0, max);
  const overflowStacks = isCompact ? stackList.slice(max) : [];

  return (
    <div
      className={cn(
        isCompact
          ? "flex flex-nowrap items-center gap-1"
          : "flex flex-row flex-wrap items-center justify-start gap-1.5 rounded-lg border border-border/70 bg-muted/25 px-2 py-1",
        className,
      )}
    >
      <TooltipProvider>
        {items.map((stack) => (
          <Tooltip key={stack}>
            <TooltipTrigger asChild>
              <div
                className={cn(
                  isCompact
                    ? "flex size-5 shrink-0 items-center justify-center rounded-[5px] bg-muted/60 p-0.5 dark:bg-white/90"
                    : "flex items-center rounded bg-card px-0.5 py-1 dark:bg-white/90",
                )}
              >
                <Image
                  src={`/icons/${stack.toLowerCase()}.svg`}
                  height={iconSize}
                  width={iconSize}
                  alt={stack}
                />
              </div>
            </TooltipTrigger>
            <TooltipContent>{stack}</TooltipContent>
          </Tooltip>
        ))}
        {overflowStacks.length > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="inline-flex h-5 shrink-0 items-center rounded-[5px] bg-muted px-1.5 text-[10px] font-medium text-muted-foreground tabular-nums">
                +{overflowStacks.length}
              </span>
            </TooltipTrigger>
            <TooltipContent>{overflowStacks.join(", ")}</TooltipContent>
          </Tooltip>
        )}
      </TooltipProvider>
    </div>
  );
}
