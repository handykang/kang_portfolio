export type Quarter = {
  name: string;
  title: string;
  details: string;
  extras: string[];
};

type QuarterMessages = { title: string; details: string } & Record<
  `extra${number}`,
  string
>;

const isYear = (key: string) => /^\d{4}$/.test(key);

/**
 * 번역 파일의 Experience 를 최근 연도부터 늘어놓는다.
 * 새 분기는 ko.json, en.json 에만 적으면 화면에 나온다.
 */
export function toExperienceYears(messages: object) {
  return Object.entries(messages)
    .filter(([key]) => isYear(key))
    .sort(([a], [b]) => Number(b) - Number(a))
    .map(([year, quarters]) => ({
      year,
      quarters: Object.entries(quarters as Record<string, QuarterMessages>)
        .sort(([a], [b]) => b.localeCompare(a))
        .map(
          ([name, { title, details, ...extras }]): Quarter => ({
            name,
            title,
            details,
            extras: Object.values(extras),
          }),
        ),
    }));
}
