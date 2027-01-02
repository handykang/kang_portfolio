import { ChevronRight, FileText, Rss } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Fragment } from "react";
import { GithubLogo, LinkedinLogo } from "@/components/icons";
import { TextShimmer } from "@/components/motion/text-shimmer";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card } from "@/components/ui/card";
import { HoverCard } from "@/components/ui/hover-card";
import { LIVE_SLOT, LIVE_VALUES } from "@/lib/dates";
import { EMAIL, LINKS, resumeHref } from "@/shared/config/links";
import { CopyButton } from "@/shared/motion/effects";
import { LiveWords } from "@/shared/motion/live-effects";
import { LiveText } from "@/shared/ui/live-text";
import { CAREERS } from "../model/careers";
import { TECH_STACK } from "../model/tech-stack";
import { HeroStats } from "./hero-stats";
import { LabeledSection } from "./labeled-section";
import { StackIcons } from "./stack-icons";

export function HeroSection() {
  return (
    <div className="mb-20 flex flex-col items-center gap-4">
      <HeroHeader />
      <div className="grid w-full grid-cols-1 items-start gap-8 lg:grid-cols-[3fr_2fr] 2xl:grid-cols-[3fr_3fr_2fr]">
        <ProfileSummary />
        <div className="flex min-w-0 flex-col gap-8 lg:row-span-2 2xl:order-last 2xl:row-span-1">
          <CareerPath />
          <BlogCard />
          <WorkingDays />
          <Philosophy />
        </div>
        <TechStack />
      </div>
    </div>
  );
}

function HeroHeader() {
  const t = useTranslations("hero.intro");

  return (
    <header className="flex w-full max-w-3xl flex-col items-center gap-5 px-1 py-8 text-center lg:py-14">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-balance lg:text-5xl">
          {t("title")}
        </h1>
        {/* will-change: 계속 움직이는 이 줄만 다시 그리고 나머지 화면은 건드리지 않는다 */}
        <TextShimmer
          as="p"
          duration={3}
          className="text-sm will-change-transform font-medium tracking-wide italic lg:text-base"
        >
          Building tools that make things handy.
        </TextShimmer>
        <p className="text-base font-medium text-balance text-foreground/80 lg:text-lg">
          {t("role")}
        </p>
        <p className="text-sm text-balance text-muted-foreground lg:text-base">
          {t("tagline")}
        </p>
      </div>

      <HeroStats />

      <div className="flex flex-wrap items-center justify-center gap-2">
        <ButtonLink href={resumeHref(useLocale())}>
          <FileText />
          {t("cta_resume")}
        </ButtonLink>
        <ButtonLink href={LINKS.github} variant="outline">
          <GithubLogo />
          {t("cta_github")}
        </ButtonLink>
        <ButtonLink href={LINKS.linkedin} variant="outline">
          <LinkedinLogo />
          {t("cta_linkedin")}
        </ButtonLink>
        <CopyButton
          value={EMAIL}
          showLabel
          labels={{ copy: t("cta_email"), copied: t("cta_email_copied") }}
          className="h-8 rounded-md px-2.5 text-foreground shadow-xs"
        />
      </div>
    </header>
  );
}

function ProfileSummary() {
  const t = useTranslations("hero.intro");

  return (
    <Card badgeTitle={t("card_label")} className="min-w-0 px-6">
      <div className="space-y-5 pt-2">
        {([1, 2, 3, 4] as const).map((n) => (
          <LabeledSection key={n} label={t(`label_${n}`)}>
            <p className="text-sm leading-6 text-pretty text-foreground/90">
              {t(`description_${n}`)}
            </p>
          </LabeledSection>
        ))}
      </div>
      <a href="#Career" className={`${buttonVariants()} mt-1 self-end`}>
        View More
      </a>
    </Card>
  );
}

function CareerPath() {
  const t = useTranslations("hero");
  const oldestFirst = CAREERS.toReversed();

  return (
    <LabeledSection label={t("careerPath.label")}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm sm:gap-2.5">
        {oldestFirst.map(({ id, summary }, i) => (
          <Fragment key={id}>
            {i > 0 && (
              <li aria-hidden="true">
                <ChevronRight className="size-3.5 text-muted-foreground" />
              </li>
            )}
            <li>
              <HoverCard
                trigger={
                  <button
                    type="button"
                    data-slot="hover-card-trigger"
                    className={`cursor-default rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring ${i === oldestFirst.length - 1 ? "text-primary" : ""}`}
                  >
                    {t(id)}
                  </button>
                }
                cardClassName="inset-x-0 mt-0 cursor-default"
              >
                <CareerSummary {...summary} />
              </HoverCard>
            </li>
          </Fragment>
        ))}
      </ol>
    </LabeledSection>
  );
}

function CareerSummary(
  summary: Record<"position" | "team" | "period", string>,
) {
  const rows = [
    ["Position", summary.position],
    ["Team", summary.team],
    ["Period", summary.period],
  ];
  return (
    <span className="grid grid-cols-[60px_1fr] gap-x-4 gap-y-1 text-sm">
      {rows.map(([name, value]) => (
        <Fragment key={name}>
          <span className="text-muted-foreground">{name}</span>
          <span className="font-medium">{value}</span>
        </Fragment>
      ))}
    </span>
  );
}

function BlogCard() {
  const t = useTranslations("hero.blog");

  return (
    <LabeledSection label={t("label")}>
      <a
        href={LINKS.blog}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center gap-3 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Rss className="size-4 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm leading-snug font-medium">
            {t("title")}
          </span>
          <span className="mt-1.5 flex flex-wrap gap-1">
            <Badge>#Blog</Badge>
            <Badge>#0.7M View</Badge>
            <Badge>#400 posts</Badge>
          </span>
        </span>
        <ChevronRight className="size-4 shrink-0 transition-[translate] group-hover:translate-x-1" />
      </a>
    </LabeledSection>
  );
}

function WorkingDays() {
  const t = useTranslations("hero.experience");

  return (
    <LabeledSection label={t("label")} className="text-center">
      <p className="font-semibold">
        <LiveText
          kind="careerYears"
          template={t("title", { years: LIVE_SLOT })}
        />
      </p>
      <div className="mt-1 text-sm text-muted-foreground">
        <LiveWords
          kind="coupangPlayDays"
          initial={LIVE_VALUES.coupangPlayDays(new Date())}
          template={t("workdays", { days: LIVE_SLOT })}
        />
      </div>
    </LabeledSection>
  );
}

function TechStack() {
  const t = useTranslations("hero.techStack");

  return (
    <Card badgeTitle={t("card_label")} className="min-w-0 px-6">
      <div className="space-y-5 pt-2">
        {TECH_STACK.map(({ title, icons, summary }) => (
          <LabeledSection key={title} label={title}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="min-w-0 flex-1 text-sm leading-6 text-pretty text-foreground/90">
                {summary}
              </p>
              <StackIcons names={icons} size={22} className="shrink-0" />
            </div>
          </LabeledSection>
        ))}
      </div>
    </Card>
  );
}

function Philosophy() {
  const t = useTranslations("hero.philosophy");

  return (
    <LabeledSection label={t("label")}>
      <ol className="divide-y divide-border">
        {([1, 2, 3] as const).map((n) => (
          <li key={n} className="flex items-center gap-2 py-1.5 text-xs">
            <Badge>{n}</Badge>
            {t(`commandment${n}`)}
          </li>
        ))}
      </ol>
    </LabeledSection>
  );
}
