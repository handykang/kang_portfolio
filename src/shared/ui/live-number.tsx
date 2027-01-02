"use client";

import { useSyncExternalStore } from "react";
import { LIVE_VALUES, type LiveKind } from "@/lib/dates";

const neverChanges = () => () => undefined;

/**
 * HTML 에는 빌드한 날의 값이 들어 있다. 그 값으로 붙은 다음 방문한 날의 값으로 바꿔
 * 하이드레이션이 어긋나지 않게 한다.
 */
export const useLiveValue = (kind: LiveKind, initial: number) =>
  useSyncExternalStore(
    neverChanges,
    () => LIVE_VALUES[kind](new Date()),
    () => initial,
  );

export function LiveNumber({
  kind,
  initial,
}: {
  kind: LiveKind;
  initial: number;
}) {
  return useLiveValue(kind, initial);
}
