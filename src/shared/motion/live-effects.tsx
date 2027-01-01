"use client";

import { LIVE_SLOT, type LiveKind } from "@/lib/dates";
import { useLiveValue } from "@/shared/ui/live-number";
import { useDeferred } from "./deferred";

const loadNumberTicker = () =>
  import("@/components/motion/number-ticker").then((m) => m.NumberTicker);

const loadTextAnimate = () =>
  import("@/components/ui/text-animate").then((m) => m.TextAnimate);

interface LiveEffectProps {
  kind: LiveKind;
  initial: number;
}

/** 0에서 굴러와 멈추는 숫자 */
export function LiveTicker({ kind, initial }: LiveEffectProps) {
  const value = useLiveValue(kind, initial);
  const Ticker = useDeferred(loadNumberTicker);
  if (!Ticker)
    return <span className="inline-block tabular-nums">{value}</span>;
  return <Ticker value={value} duration={1.2} />;
}

/** 낱말이 차례로 올라오는 문장 */
export function LiveWords({
  kind,
  initial,
  template,
}: LiveEffectProps & { template: string }) {
  const value = useLiveValue(kind, initial);
  const text = template.replace(LIVE_SLOT, String(value));
  const Words = useDeferred(loadTextAnimate, {
    shouldLoad: () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
  });
  if (!Words) return <p>{text}</p>;
  return (
    <Words animation="slideUp" by="word" duration={0.6}>
      {text}
    </Words>
  );
}
