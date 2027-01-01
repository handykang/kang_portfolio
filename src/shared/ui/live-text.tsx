import { LIVE_VALUES, type LiveKind } from "@/lib/dates";
import { LiveNumber } from "./live-number";

/** 번역문의 숫자 자리. `t("key", { days: LIVE_SLOT })` 처럼 넣는다. */
export const LIVE_SLOT = "{n}";

/** 오늘 날짜로 세는 숫자가 든 문장 */
export function LiveText({
  kind,
  template,
}: {
  kind: LiveKind;
  template: string;
}) {
  const [before, after] = template.split(LIVE_SLOT);
  return (
    <>
      {before}
      <LiveNumber kind={kind} initial={LIVE_VALUES[kind](new Date())} />
      {after}
    </>
  );
}
