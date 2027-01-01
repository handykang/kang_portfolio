import type { ReactNode } from "react";

/** 이름표. 같은 글자가 이미 alt 나 aria-label 에 있어 화면 읽기에서는 뺀다. */
export function Tooltip({
  content,
  children,
}: {
  content: string;
  children: ReactNode;
}) {
  return (
    <span className="tooltip">
      {children}
      <span aria-hidden="true" data-slot="tooltip-content">
        {content}
      </span>
    </span>
  );
}
