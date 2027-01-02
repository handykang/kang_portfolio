import { Book, BookOpen, Newspaper } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { formatIsoDate } from "@/lib/dates";
import { LINKS } from "@/shared/config/links";
import { SECTION_IDS } from "@/shared/config/sections";
import { LiveText } from "./live-text";
import { SECTION_ICONS } from "./section-icons";
import { SectionLink } from "./section-link";

const WRITING = [
  { title: "Dev Blog", href: LINKS.blog, icon: Book },
  { title: "Book", href: LINKS.book, icon: BookOpen },
  { title: "Articles", href: LINKS.articles, icon: Newspaper },
];

const ITEM_CLASS =
  "relative flex h-8 items-center gap-2 rounded-md px-2 text-sm outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring [&>svg]:size-4 [&>svg]:shrink-0";
const ACTIVE_CLASS =
  "before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-primary before:opacity-0 before:transition-opacity data-[active=true]:bg-sidebar-accent data-[active=true]:font-semibold data-[active=true]:text-sidebar-accent-foreground data-[active=true]:before:opacity-100";

const lastUpdated = process.env.NEXT_PUBLIC_LAST_UPDATED;

export function AppSidebar() {
  const t = useTranslations("footer");

  return (
    <aside
      data-slot="sidebar"
      className="sticky top-0 hidden h-svh w-(--sidebar-width) shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex"
    >
      <div className="flex items-center gap-3 px-4 pt-4 pb-2">
        {/* biome-ignore lint/performance/noImgElement: 이미 줄여 둔 이미지 */}
        <img
          className="size-12 shrink-0 rounded-xl outline-1 -outline-offset-1 outline-black/10 dark:outline-white/15"
          src="/images/intro/icon-128.webp"
          alt="Handy Kang"
          width={48}
          height={48}
        />
        <div>
          <p className="text-xl font-semibold">Handy Kang</p>
          <p className="text-xs font-semibold">Kang Gyeong Seok</p>
        </div>
      </div>
      <nav className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
        <SidebarGroup label="Portfolio">
          {SECTION_IDS.map((id) => {
            const Icon = SECTION_ICONS[id];
            return (
              <li key={id}>
                <SectionLink
                  id={id}
                  className={`${ITEM_CLASS} ${ACTIVE_CLASS}`}
                >
                  <Icon />
                  {id}
                </SectionLink>
              </li>
            );
          })}
        </SidebarGroup>
        <SidebarGroup label="Writing">
          {WRITING.map(({ title, href, icon: Icon }) => (
            <li key={title}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className={ITEM_CLASS}
              >
                <Icon />
                {title}
              </a>
            </li>
          ))}
        </SidebarGroup>
      </nav>
      <p className="p-4 text-xs text-muted-foreground">
        {lastUpdated && (
          <>
            {t("lastUpdated")}: {formatIsoDate(lastUpdated)}
            <br />
          </>
        )}
        <LiveText kind="copyrightYear" template="copyright © {n} Handy Kang." />
        <br />
        All rights reserved.
      </p>
    </aside>
  );
}

function SidebarGroup({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="p-2">
      <p className="flex h-8 items-center px-2 text-xs font-medium text-sidebar-foreground/70">
        {label}
      </p>
      <ul className="flex flex-col gap-1">{children}</ul>
    </div>
  );
}
