import { useMessages, useTranslations } from "next-intl";
import { Card, CardBadge } from "@/components/ui/card";
import { type Quarter, toExperienceYears } from "../model/experience";
import { SectionLayout } from "./section-layout";
import { Timeline, TimelineItem } from "./timeline";

export function ExperienceSection() {
  const t = useTranslations("Experience");
  const years = toExperienceYears(useMessages().Experience);

  return (
    <SectionLayout id="Experience" description={t("subtitle")}>
      <Timeline>
        {years.map(({ year, quarters }, index) => (
          <TimelineItem
            key={year}
            aria-labelledby={`experience-year-${year}`}
            current={index === 0}
            dotClassName="top-4"
            className="flex flex-col gap-4 pb-12 md:pb-14"
          >
            <h3
              id={`experience-year-${year}`}
              className="text-2xl leading-8 font-bold tracking-tight tabular-nums"
            >
              {year}
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-4">
              {quarters.map((quarter) => (
                <QuarterCard key={quarter.name} {...quarter} />
              ))}
            </div>
          </TimelineItem>
        ))}
      </Timeline>
    </SectionLayout>
  );
}

function QuarterCard({ name, title, details, extras }: Quarter) {
  return (
    <Card className="min-w-0 gap-3 overflow-hidden py-0 pb-5">
      <CardBadge className="static w-fit rounded-none rounded-br-md border-t-0 border-l-0 px-4 py-1.5 text-xs tracking-normal text-foreground">
        {name}
      </CardBadge>
      <div className="flex flex-col gap-2 px-5">
        <h4 className="leading-snug font-semibold tracking-tight text-pretty">
          {title}
        </h4>
        <p className="text-sm leading-relaxed text-pretty text-foreground/75">
          {details}
        </p>
      </div>
      <ul className="mx-5 list-disc space-y-1.5 border-t border-border/50 pt-3 pl-4 text-[13px] leading-snug text-muted-foreground">
        {extras.map((extra) => (
          <li key={extra}>{extra}</li>
        ))}
      </ul>
    </Card>
  );
}
