"use client";

import { useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { Dock, DockIcon } from "@/components/ui/dock";
import { layOutDock } from "./dock-layout";

const ICON_SIZE = 40;
const MAGNIFIED_SIZE = 60;

export interface DockBarProps {
  /** 줄로 나뉘는 아이콘 묶음 */
  groups: ReactNode[][];
}

/** 마우스가 다가가면 아이콘 자리가 커지는 독 */
export function DockBar({ groups }: DockBarProps) {
  const reduce = useReducedMotion();
  return (
    <Dock
      direction="middle"
      iconSize={ICON_SIZE}
      iconMagnification={reduce ? ICON_SIZE : MAGNIFIED_SIZE}
      className="mt-0"
    >
      {layOutDock(groups, (icon, key) => (
        <DockIcon key={key}>{icon}</DockIcon>
      ))}
    </Dock>
  );
}
