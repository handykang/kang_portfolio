"use client";

import { ArrowUp, Home } from "lucide-react";
import { useHasScrolledAway } from "@/lib/active-section";

const scrollToTop = () => window.scrollTo({ top: 0 });

export function HomeButton({ className }: { className: string }) {
  return (
    <button
      type="button"
      aria-label="Home"
      onClick={scrollToTop}
      className={className}
    >
      <Home className="size-5" />
    </button>
  );
}

export function ScrollToTop({ className }: { className: string }) {
  const visible = useHasScrolledAway();
  return (
    <button
      type="button"
      aria-label="Scroll to top"
      data-visible={visible}
      onClick={scrollToTop}
      className={`${className} invisible scale-90 opacity-0 transition-[opacity,scale,visibility] duration-200 data-[visible=true]:visible data-[visible=true]:scale-100 data-[visible=true]:opacity-100`}
    >
      <ArrowUp className="size-5" />
    </button>
  );
}
