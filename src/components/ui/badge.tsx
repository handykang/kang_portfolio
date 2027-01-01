import type { ReactNode } from "react";

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex w-fit shrink-0 items-center justify-center rounded-md bg-secondary/85 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-secondary-foreground">
      {children}
    </span>
  );
}
