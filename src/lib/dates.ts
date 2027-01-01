const DAY_MS = 86_400_000;
const CAREER_START = { year: 2018, month: 12, day: 1 };
const COUPANG_PLAY_START = { year: 2025, month: 10, day: 1 };

type CalendarDate = { year: number; month: number; day: number };

const toUtcDay = ({ year, month, day }: CalendarDate) =>
  Date.UTC(year, month - 1, day) / DAY_MS;

const localDate = (now: Date): CalendarDate => ({
  year: now.getFullYear(),
  month: now.getMonth() + 1,
  day: now.getDate(),
});

function fullMonthsSince(start: CalendarDate, now: Date) {
  const today = localDate(now);
  const months = (today.year - start.year) * 12 + (today.month - start.month);
  return today.day < start.day ? months - 1 : months;
}

/** 2018.12 부터 센 연차. 첫해가 1년차다. */
export const careerYears = (now: Date) =>
  Math.floor(fullMonthsSince(CAREER_START, now) / 12) + 1;

export const coupangPlayDays = (now: Date) =>
  toUtcDay(localDate(now)) - toUtcDay(COUPANG_PLAY_START);

/** "2026-12-21T00:36:13+09:00" → "2026.12.21" */
export const formatIsoDate = (iso: string) =>
  iso.slice(0, 10).replaceAll("-", ".");

/** 오늘 날짜로 세는 숫자들 */
export const LIVE_VALUES = {
  careerYears,
  coupangPlayDays,
  copyrightYear: (now: Date) => now.getFullYear(),
};

export type LiveKind = keyof typeof LIVE_VALUES;

/** 번역문의 숫자 자리. `t("key", { days: LIVE_SLOT })` 처럼 넣는다. */
export const LIVE_SLOT = "{n}";
