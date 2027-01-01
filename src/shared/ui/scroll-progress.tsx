"use client";

import { useEffect, useRef } from "react";

/** 읽은 만큼 차는 막대. 스크롤 타임라인을 지원하면 CSS 만으로 움직인다. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (CSS.supports("animation-timeline: scroll()")) return;
    const update = () => {
      const { scrollHeight, clientHeight } = document.documentElement;
      const progress =
        window.scrollY / Math.max(1, scrollHeight - clientHeight);
      if (ref.current) ref.current.style.scale = `${progress} 1`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div
      ref={ref}
      className="scroll-progress fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-primary"
    />
  );
}
