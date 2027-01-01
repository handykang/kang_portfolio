import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { HoverCard } from "@/components/ui/hover-card";
import { careerYears } from "@/lib/dates";
import { LINKS } from "@/shared/config/links";
import { LiveNumber } from "@/shared/ui/live-number";
import { LIVE_SLOT, LiveText } from "@/shared/ui/live-text";

const YEARS_ITEMS = [0, 1, 2, 3] as const;

export function HeroStats() {
  const t = useTranslations("hero");
  const years = careerYears(new Date());

  return (
    <ul
      data-hero-stats
      className="flex flex-col items-center gap-y-1.5 text-sm sm:flex-row sm:flex-wrap sm:justify-center"
    >
      <Stat
        href="#Career"
        label={t.rich("intro.stat_years", {
          years,
          num: () => <LiveNumber kind="careerYears" initial={years} ticker />,
        })}
        title={t("stats.years.title")}
        cta={t("stats.years.cta")}
      >
        {YEARS_ITEMS.map((i) => (
          <span key={i} className="block">
            {t(`stats.years.items.${i}`)}
          </span>
        ))}
        <span className="mt-1 block text-muted-foreground tabular-nums">
          <LiveText
            kind="coupangPlayDays"
            template={t("stats.years.footnote", { days: LIVE_SLOT })}
          />
        </span>
      </Stat>
      <Stat
        href={LINKS.book}
        label={t("intro.stat_book")}
        title={t("stats.book.title")}
        meta={t("stats.book.meta")}
        cta={t("stats.book.cta")}
      >
        {t("stats.book.desc")}
      </Stat>
      <Stat
        href={LINKS.blog}
        label={t("intro.stat_blog")}
        title={t("stats.blog.title")}
        meta={t("stats.blog.meta")}
        cta={t("stats.blog.cta")}
      >
        {t("stats.blog.desc")}
      </Stat>
    </ul>
  );
}

function Stat({
  href,
  label,
  title,
  meta,
  cta,
  children,
}: {
  href: string;
  label: ReactNode;
  title: string;
  meta?: string;
  cta: string;
  children: ReactNode;
}) {
  const external = !href.startsWith("#");
  return (
    <li className="flex items-center not-first:before:mx-2 not-first:before:hidden not-first:before:text-muted-foreground/50 not-first:before:content-['·'] sm:not-first:before:inline">
      <HoverCard
        className="relative inline-flex"
        cardClassName="left-1/2 w-72 -translate-x-1/2 text-sm"
        trigger={
          <a
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noreferrer" : undefined}
            className="rounded-sm font-medium text-foreground/80 tabular-nums underline decoration-muted-foreground/50 decoration-dotted underline-offset-4 outline-none transition-colors hover:text-foreground hover:decoration-foreground/60 focus-visible:ring-2 focus-visible:ring-ring"
          >
            {label}
          </a>
        }
      >
        <span className="block leading-snug font-semibold">{title}</span>
        {meta && (
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {meta}
          </span>
        )}
        <span className="mt-2 block text-xs leading-relaxed text-foreground/85">
          {children}
        </span>
        <span className="mt-2 flex items-center gap-1 text-xs font-medium text-primary">
          {cta}
          <ArrowUpRight className="size-3" />
        </span>
      </HoverCard>
    </li>
  );
}
