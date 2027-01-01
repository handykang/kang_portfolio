"use client";

import { useSyncExternalStore } from "react";
import { NumberTicker } from "@/components/motion/number-ticker";
import { LIVE_VALUES, type LiveKind } from "@/lib/dates";

const neverChanges = () => () => undefined;

/**
 * HTML 에는 빌드한 날의 값이 들어 있다. 그 값으로 붙은 다음 방문한 날의 값으로 바꿔
 * 하이드레이션이 어긋나지 않게 한다.
 */
export function LiveNumber({
  kind,
  initial,
  ticker = false,
}: {
  kind: LiveKind;
  initial: number;
  ticker?: boolean;
}) {
  const value = useSyncExternalStore(
    neverChanges,
    () => LIVE_VALUES[kind](new Date()),
    () => initial,
  );
  return ticker ? <NumberTicker value={value} /> : value;
}
