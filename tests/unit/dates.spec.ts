import { expect, test } from "@playwright/test";
import {
  careerYears,
  coupangPlayDays,
  formatIsoDate,
} from "../../src/lib/dates";

const at = (date: string) => new Date(`${date}T12:00:00`);

test("연차는 12월 1일에 올라간다", () => {
  expect(careerYears(at("2018-12-01"))).toBe(1);
  expect(careerYears(at("2026-11-30"))).toBe(8);
  expect(careerYears(at("2026-12-01"))).toBe(9);
  expect(careerYears(at("2027-01-01"))).toBe(9);
});

test("재직 일수는 하루에 1씩 오르고 윤년도 센다", () => {
  expect(coupangPlayDays(at("2025-10-01"))).toBe(0);
  expect(coupangPlayDays(at("2026-10-01"))).toBe(365);
  expect(coupangPlayDays(at("2028-03-01"))).toBe(882);
  expect(coupangPlayDays(new Date("2025-10-02T00:00:01"))).toBe(1);
  expect(coupangPlayDays(new Date("2025-10-02T23:59:59"))).toBe(1);
});

test("커밋 날짜를 점으로 잇는다", () => {
  expect(formatIsoDate("2026-12-21T00:36:13+09:00")).toBe("2026.12.21");
});
