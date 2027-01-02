import { SECTION_IDS } from "@/shared/config/sections";
import { SECTION_ICONS } from "./section-icons";
import { SectionLink } from "./section-link";

/** 사이드바가 없는 화면의 상단 구역 메뉴 */
export function MobileSectionNav() {
  return (
    <nav
      aria-label="Sections"
      className="sticky top-0 z-40 -mx-4 border-b bg-background/90 backdrop-blur-sm sm:-mx-8 md:hidden"
    >
      {/* 오른쪽은 테마·언어 버튼 자리라 흐리게 비워 둔다 */}
      <ul className="scrollbar-hide relative flex gap-1 overflow-x-auto scroll-smooth px-3 py-2 pr-40 [mask-image:linear-gradient(to_right,black_calc(100%-11rem),transparent_calc(100%-9.5rem))] motion-reduce:scroll-auto">
        {SECTION_IDS.map((id) => {
          const Icon = SECTION_ICONS[id];
          return (
            <li key={id} className="shrink-0">
              <SectionLink
                id={id}
                followsActive
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-medium text-muted-foreground transition-colors data-[active=true]:border-primary data-[active=true]:bg-primary data-[active=true]:text-primary-foreground"
              >
                <Icon className="size-3.5" />
                {id}
              </SectionLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
