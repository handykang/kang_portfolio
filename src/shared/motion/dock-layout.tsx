import type { ReactNode } from "react";

/** 아이콘 묶음을 한 줄로 펴고 묶음 사이에 줄을 긋는다. */
export const layOutDock = (
  groups: ReactNode[][],
  renderIcon: (icon: ReactNode, key: string) => ReactNode,
) =>
  groups.flatMap((icons, group) => [
    group > 0 && (
      <span
        // biome-ignore lint/suspicious/noArrayIndexKey: 순서가 바뀌지 않는다
        key={`divider-${group}`}
        aria-hidden="true"
        className="h-full w-px shrink-0 bg-border"
      />
    ),
    ...icons.map((icon, i) => renderIcon(icon, `${group}-${i}`)),
  ]);
