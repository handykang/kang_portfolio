"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { useIsActiveSection } from "@/lib/active-section";
import type { SectionId } from "@/shared/config/sections";

interface SectionLinkProps {
  id: SectionId;
  className: string;
  /** 가로 목록 안에서 현재 위치가 되면 왼쪽으로 끌어온다 */
  followsActive?: boolean;
  children: ReactNode;
}

const LIST_PADDING = 12;

/** 구역으로 가는 링크. 지금 보고 있는 구역이면 data-active 가 켜진다. */
export function SectionLink({
  id,
  className,
  followsActive = false,
  children,
}: SectionLinkProps) {
  const active = useIsActiveSection(id);
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!active || !followsActive || !ref.current) return;
    ref.current.closest("ul")?.scrollTo({
      left: Math.max(0, ref.current.offsetLeft - LIST_PADDING),
    });
  }, [active, followsActive]);

  return (
    <a
      ref={ref}
      href={`#${id}`}
      data-active={active}
      aria-current={active ? "location" : undefined}
      className={className}
    >
      {children}
    </a>
  );
}
