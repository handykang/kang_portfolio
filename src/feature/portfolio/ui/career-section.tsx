"use client";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import CompanyDetailInfoDialog from "./company-detail-info-dialog";
import SectionLayout from "./section-layout";

type CareerItem = {
  name: string;
  role?: string | string[];
  period?: string;
  description: string;
  links?: { title: string; href: string }[];
  thumbnail?: string;
  logoClassName?: string;
  id: string;
};

const itemVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.25 } },
};

export default function CareerSection() {
  const t = useTranslations("Career");

  const careers: CareerItem[] = [
    {
      id: "coupang-play",
      name: t("coupang-play.name"),
      role: "Sr.Frontend Engineer",
      period: "2025.10 - current",
      description: t("coupang-play.description"),
      links: [{ title: "Homepage", href: "https://www.coupangplay.com/" }],
      thumbnail: "/images/company/coupang-play.jpg",
      logoClassName: "scale-110",
    },
    {
      id: "gaudiolab",
      name: t("gaudiolab.name"),
      role: "Lead Frontend Engineer",
      period: "2022.07 - 2025.09",
      description: t("gaudiolab.description"),
      links: [
        { title: "Homepage", href: "https://www.gaudiolab.com/" },
        {
          title: "Youtube",
          href: "https://www.youtube.com/results?search_query=%EA%B0%80%EC%9A%B0%EB%94%94%EC%98%A4%EB%9E%A9",
        },
      ],
      thumbnail: "/images/company/gaudiolab.png",
      logoClassName: "scale-125",
    },
    {
      id: "tmax",
      name: t("tmax.name"),
      role: "Research Engineer",
      period: "2020.02 - 2022.06",
      description: t("tmax.description"),
      thumbnail: "/images/company/tmax.png",
      logoClassName: "scale-[1.9]",
      links: [{ title: "Homepage", href: "https://www.tmaxsoft.com/" }],
    },
    {
      id: "carchap",
      name: t("carchap.name"),
      role: "CTO & Co-founder",
      period: "2018.12 - 2020.05",
      description: t("carchap.description"),
      links: [
        { title: "Homepage", href: "https://www.carchapapp.com/" },
        {
          title: "Youtube",
          href: "https://www.youtube.com/results?search_query=%EC%B9%B4%EC%B0%B9",
        },
      ],
      thumbnail: "/images/company/carchap.png",
      logoClassName: "scale-115",
    },
  ];
  return (
    <SectionLayout id="Career" title="Career" description={t("subtitle")}>
      <ol className="m-0 flex list-none flex-col p-0">
        {careers.map((item, index) => {
          const isCurrent = index === 0;
          const isLast = index === careers.length - 1;
          return (
            <motion.li
              key={item.id}
              variants={itemVariants}
              className="relative grid grid-cols-[20px_1fr] gap-x-4 sm:grid-cols-[24px_1fr] sm:gap-x-6"
            >
              {/* 타임라인 축: 세로선과 점을 같은 열 중앙에 고정 */}
              <div className="relative flex justify-center">
                {index > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 h-7 w-px -translate-x-1/2 bg-border sm:h-8"
                  />
                )}
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="absolute top-7 bottom-0 left-1/2 w-px -translate-x-1/2 bg-border sm:top-8"
                  />
                )}
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative z-10 mt-7 size-2.5 shrink-0 -translate-y-1/2 rounded-full sm:mt-8",
                    isCurrent
                      ? "bg-primary ring-4 ring-primary/20 outline-2 outline-background"
                      : "border-2 border-primary/70 bg-background ring-4 ring-background",
                  )}
                />
              </div>

              <div className={cn("min-w-0", !isLast && "pb-9 sm:pb-10")}>
                <div className="grid grid-cols-[56px_1fr] items-start gap-4 sm:grid-cols-[64px_1fr] sm:gap-5">
                  <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 shadow-[var(--shadow-card)] outline-1 -outline-offset-1 outline-black/10 dark:outline-white/15 sm:size-16">
                    {item.thumbnail ? (
                      <Image
                        unoptimized
                        priority
                        src={item.thumbnail}
                        alt={item.name}
                        className={cn(
                          "size-full object-contain",
                          item.logoClassName,
                        )}
                        width={64}
                        height={64}
                      />
                    ) : (
                      <div className="text-xs text-muted-foreground">
                        No Image
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-col gap-1">
                    {item.period && (
                      <p className="m-0 text-xs font-medium leading-4 text-muted-foreground tabular-nums">
                        {item.period}
                      </p>
                    )}
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <h3 className="m-0 text-lg font-semibold leading-snug tracking-tight text-foreground sm:text-xl">
                        {item.name}
                      </h3>
                      {item.role && (
                        <span className="text-sm font-medium text-muted-foreground">
                          {Array.isArray(item.role)
                            ? item.role.join(" · ")
                            : item.role}
                        </span>
                      )}
                    </div>
                    <p className="m-0 mt-0.5 text-pretty text-sm leading-relaxed text-foreground/85">
                      {item.description}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {item.links?.map((l) => (
                        <Button
                          key={l.href}
                          asChild
                          variant="outline"
                          size="xs"
                        >
                          <Link href={l.href} target="_blank" rel="noreferrer">
                            {l.title}
                            <ArrowUpRight className="text-muted-foreground" />
                          </Link>
                        </Button>
                      ))}
                      <CompanyDetailInfoDialog
                        company={item.id}
                        companyLabel={item.name}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </SectionLayout>
  );
}
