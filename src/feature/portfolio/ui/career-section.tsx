import { ArrowUpRight, Images } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { Carousel } from "@/components/ui/carousel";
import { Dialog } from "@/components/ui/dialog";
import { CAREERS } from "../model/careers";
import { SectionLayout } from "./section-layout";
import { Timeline, TimelineItem } from "./timeline";

export function CareerSection() {
  const t = useTranslations("Career");

  return (
    <SectionLayout id="Career" description={t("subtitle")}>
      <Timeline>
        {CAREERS.map((career, index) => (
          <TimelineItem
            key={career.id}
            current={index === 0}
            dotClassName="top-7 sm:top-8"
            className="grid grid-cols-[56px_1fr] items-start gap-4 pb-9 sm:grid-cols-[64px_1fr] sm:gap-5 sm:pb-10"
          >
            <div className="flex size-14 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 shadow-[var(--shadow-card)] outline-1 -outline-offset-1 outline-black/10 sm:size-16 dark:outline-white/15">
              {/* biome-ignore lint/performance/noImgElement: 이미 줄여 둔 이미지 */}
              <img
                src={career.logo}
                alt={t(`${career.id}.name`)}
                className={`size-full object-contain ${career.logoClassName}`}
                width={64}
                height={64}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-xs font-medium text-muted-foreground tabular-nums">
                {career.period}
              </p>
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h3 className="text-lg leading-snug font-semibold tracking-tight sm:text-xl">
                  {t(`${career.id}.name`)}
                </h3>
                <p className="text-sm font-medium text-muted-foreground">
                  {career.role}
                </p>
              </div>
              <p className="mt-0.5 text-sm leading-relaxed text-pretty text-foreground/85">
                {t(`${career.id}.description`)}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {career.links.map((link) => (
                  <ButtonLink
                    key={link.href}
                    href={link.href}
                    variant="outline"
                    size="xs"
                  >
                    {link.title}
                    <ArrowUpRight className="text-muted-foreground" />
                  </ButtonLink>
                ))}
                {career.slides && (
                  <Dialog
                    trigger={
                      <>
                        <Images />
                        Detail
                      </>
                    }
                    triggerClassName={buttonVariants({ size: "xs" })}
                    title={t(`${career.id}.name`)}
                    description={t("detail.description")}
                    className="sm:max-w-2xl"
                    closeFooter
                  >
                    <Carousel
                      slides={career.slides}
                      aspectClassName="aspect-video"
                    />
                  </Dialog>
                )}
              </div>
            </div>
          </TimelineItem>
        ))}
      </Timeline>
    </SectionLayout>
  );
}
