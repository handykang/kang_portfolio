"use client";

import { ArrowUp, Copy, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { useHasScrolledAway } from "@/lib/active-section";

// BeUI 원본을 받기 전과 못 받았을 때 쓰는, 움직임만 없는 같은 단추들

const COPIED_MS = 1600;

export function PlainThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  // 서버는 사용자의 테마를 모른다. 아이콘은 CSS 가, 이름은 붙은 뒤에 맞춘다.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={className}
    >
      <Moon className="dark:hidden" />
      <Sun className="hidden dark:block" />
    </button>
  );
}

export interface PlainCopyButtonProps {
  value: string;
  labels: { copy: string; copied: string };
  className: string;
}

export function PlainCopyButton({
  value,
  labels,
  className,
}: PlainCopyButtonProps) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = () =>
    navigator.clipboard.writeText(value).then(
      () => setCopied(true),
      () => undefined,
    );

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={`inline-flex items-center border border-border text-sm font-medium ${className}`}
      >
        <Copy aria-hidden="true" className="size-4 shrink-0" />
        <span className="px-1.5">{copied ? labels.copied : labels.copy}</span>
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? labels.copied : ""}
      </span>
    </>
  );
}

export function PlainScrollToTop({ className }: { className: string }) {
  const visible = useHasScrolledAway();
  if (!visible) return null;
  return (
    <button
      type="button"
      aria-label="Scroll to top"
      onClick={() => window.scrollTo({ top: 0 })}
      className={className}
    >
      <ArrowUp className="size-5" />
    </button>
  );
}
