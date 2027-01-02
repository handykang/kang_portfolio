import { useSyncExternalStore } from "react";
import { SECTION_IDS, type SectionId } from "@/shared/config/sections";

const INITIAL = { active: SECTION_IDS[0] as SectionId, pastFold: false };

let state = INITIAL;
let frame = 0;
const listeners = new Set<() => void>();

/** 화면을 가장 많이 차지한 구역 */
function findActiveSection(): SectionId {
  let best: { id: SectionId; visible: number } = {
    id: INITIAL.active,
    visible: 0,
  };
  for (const id of SECTION_IDS) {
    const rect = document.getElementById(id)?.getBoundingClientRect();
    if (!rect) continue;
    const visible =
      Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
    if (visible > best.visible) best = { id, visible };
  }
  return best.id;
}

function update() {
  frame = 0;
  const active = findActiveSection();
  const pastFold = window.scrollY > window.innerHeight;
  if (active === state.active && pastFold === state.pastFold) return;
  state = { active, pastFold };
  for (const listener of listeners) listener();
}

function schedule() {
  frame ||= requestAnimationFrame(update);
}

// 구독자가 몇이든 스크롤 리스너는 하나만 둔다
function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
  }
  listeners.add(listener);
  schedule();
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    cancelAnimationFrame(frame);
    frame = 0;
  };
}

export const useIsActiveSection = (id: SectionId) =>
  useSyncExternalStore(
    subscribe,
    () => state.active === id,
    () => INITIAL.active === id,
  );

/** 첫 구역이나 첫 화면을 벗어났는지 */
export const useHasScrolledAway = () =>
  useSyncExternalStore(
    subscribe,
    () => state.pastFold || state.active !== INITIAL.active,
    () => false,
  );
