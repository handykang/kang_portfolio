"use client";

import type { ReactNode } from "react";

/** popover 안의 새 탭 링크. 고르고 돌아왔을 때 메뉴가 열려 있지 않게 닫는다. */
export function PopoverLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      onClick={(event) =>
        event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover()
      }
      className={className}
    >
      {children}
    </a>
  );
}
