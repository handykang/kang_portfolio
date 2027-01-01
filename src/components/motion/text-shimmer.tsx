// beui.dev/components/motion/text-shimmer
import type { ReactNode } from "react";

/** 빛이 글자를 한 번 훑고 멈춘다. */
export function TextShimmer({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <p className={`text-shimmer ${className}`}>{children}</p>;
}
