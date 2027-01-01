// beui.dev/components/motion/number/ticker
import type { CSSProperties } from "react";

const DIGITS = "0123456789";

/** 숫자 자리가 0에서 굴러와 멈춘다. */
export function NumberTicker({ value }: { value: number }) {
  // 자릿수가 늘어도 일의 자리는 그대로 이어지게 오른쪽부터 센다
  const digits = [...String(value)].map((digit, i, all) => ({
    digit,
    place: all.length - i,
  }));
  return (
    <span className="inline-flex tabular-nums">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex">
        {digits.map(({ digit, place }) => (
          <span
            key={place}
            className="relative inline-block w-[1ch] [clip-path:inset(0)]"
          >
            <span className="invisible">{digit}</span>
            <span
              className="ticker-digits"
              style={{ "--digit": digit } as CSSProperties}
            >
              {DIGITS}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
