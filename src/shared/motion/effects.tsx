"use client";

import type { ReactNode } from "react";
import type { ThemeToggleProps } from "@/components/motion/theme-toggle";
import type { TiltCardProps } from "@/components/motion/tilt-card";
import { deferred } from "./deferred";
import type { DockBarProps } from "./dock-bar";
import { layOutDock } from "./dock-layout";
import {
  PlainCopyButton,
  type PlainCopyButtonProps,
  PlainScrollToTop,
  PlainThemeToggle,
} from "./plain";

export const ThemeToggle = deferred<ThemeToggleProps>(
  () => import("@/components/motion/theme-toggle").then((m) => m.ThemeToggle),
  PlainThemeToggle,
);

export const CopyButton = deferred<PlainCopyButtonProps & { showLabel: true }>(
  () => import("@/components/motion/copy-button").then((m) => m.CopyButton),
  PlainCopyButton,
);

export const TiltCard = deferred<TiltCardProps>(
  () => import("@/components/motion/tilt-card").then((m) => m.TiltCard),
  ({ children, className }) => (
    <div className={`relative overflow-hidden ${className}`}>{children}</div>
  ),
  {
    // 원본도 이 조건에서는 기울지 않는다
    shouldLoad: () =>
      matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches,
  },
);

export const DockBar = deferred<DockBarProps>(
  () => import("./dock-bar").then((m) => m.DockBar),
  ({ groups }) => (
    <div className="flex h-[58px] w-max items-center justify-center gap-2 rounded-2xl border p-0.5 px-2 backdrop-blur-md">
      {layOutDock(groups, (icon, key) => (
        <div key={key} className="flex size-10 items-center justify-center">
          <div>{icon}</div>
        </div>
      ))}
    </div>
  ),
);

export const ScrollToTop = deferred<{ className: string }>(
  () => import("./scroll-to-top").then((m) => m.ScrollToTop),
  PlainScrollToTop,
);

/** 아직 화면에 없을 때만 숨겼다가 스크롤해 오면 나타난다. 이미 보이는 글은 그대로 둔다. */
export const Reveal = deferred<{
  className: string;
  amount: number;
  children: ReactNode;
}>(
  () => import("@/components/motion/scroll-reveal").then((m) => m.ScrollReveal),
  ({ className, children }) => <div className={className}>{children}</div>,
  {
    shouldStart: (shown) => {
      const rect = shown?.getBoundingClientRect();
      return !!rect && (rect.top >= window.innerHeight || rect.bottom <= 0);
    },
  },
);
