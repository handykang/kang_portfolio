"use client";
// beui.dev/components/motion/theme-toggle

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

export function ThemeToggle({ className }: { className: string }) {
  const { setTheme, resolvedTheme } = useTheme();
  // 서버는 사용자의 테마를 모른다. 아이콘은 CSS 가, 이름은 붙은 뒤에 맞춘다.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === "dark";

  const toggle = () => {
    // 전환은 조금 뒤에 실행된다. 연달아 눌러도 맞게 그때의 화면을 보고 뒤집는다.
    const apply = () =>
      flushSync(() =>
        setTheme(
          document.documentElement.classList.contains("dark")
            ? "light"
            : "dark",
        ),
      );
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || !document.startViewTransition) return apply();

    // 연달아 누르면 앞의 전환이 건너뛰어지며 거절된다. 테마는 그래도 바뀐다.
    document.startViewTransition(apply).ready.catch(() => undefined);
  };

  return (
    <button
      type="button"
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      onClick={toggle}
      className={className}
    >
      <Moon className="dark:hidden" />
      <Sun className="hidden dark:block" />
    </button>
  );
}
