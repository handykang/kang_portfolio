"use client";

import { domAnimation, LazyMotion } from "motion/react";
import type { ReactNode } from "react";

/** motion 기능 중 쓰는 것(나타나기·사라지기, 스프링, 누르기, 화면에 들어옴)만 넣는다. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>;
}
