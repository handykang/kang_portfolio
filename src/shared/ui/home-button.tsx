"use client";

import { Home } from "lucide-react";

export function HomeButton({ className }: { className: string }) {
  return (
    <button
      type="button"
      aria-label="Home"
      onClick={() => window.scrollTo({ top: 0 })}
      className={className}
    >
      <Home className="size-5" />
    </button>
  );
}
