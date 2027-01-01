import type { ReactNode } from "react";
import type { SectionId } from "@/shared/config/sections";

export function SectionLayout({
  id,
  description,
  children,
}: {
  id: SectionId;
  description: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="flex scroll-mt-14 flex-col gap-7 pt-10 md:scroll-mt-0"
    >
      <header className="flex flex-col gap-1.5">
        <h2
          id={`${id}-heading`}
          className="text-2xl font-bold tracking-tight text-balance sm:text-3xl"
        >
          {id}
        </h2>
        <p className="text-sm text-pretty text-muted-foreground sm:text-base">
          {description}
        </p>
      </header>
      {children}
    </section>
  );
}
