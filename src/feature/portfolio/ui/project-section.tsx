"use client";

import { ExternalLink, Github, Play } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { TiltCard } from "@/components/motion/tilt-card";
import { StackChip } from "@/components/stack-chip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import SectionLayout from "./section-layout";

export type ProjectItem = {
  id: string;
  title: string;
  description: string;
  /** 서비스 핵심 철학 (카드 하단 단일 배지) */
  philosophy: string;
  /** 기간 · 역할 · 상태 같은 한 줄 요약 (선택) */
  meta?: string;
  /** 정지 썸네일 (가볍게, 항상 보임) */
  poster: string;
  /** 화면 녹화 GIF (클릭했을 때만 로드) */
  recording?: string;
  stacks?: string[]; // shown inside detail dialog
  link?: string;
};

const itemVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.25 } },
};

function PhilosophyBadge({
  text,
  inline = false,
  className,
}: {
  text: string;
  inline?: boolean;
  className?: string;
}) {
  const [keyword, detail] = text.split(" · ");
  return (
    <span
      title={text}
      className={cn(
        "inline-flex min-w-0 max-w-full items-center gap-1 overflow-hidden rounded-md border border-border/70 bg-muted/50 px-1.5 py-0.5 leading-5 text-muted-foreground",
        inline ? "px-2 text-xs" : "text-[10px] tracking-[-0.02em]",
        className,
      )}
    >
      {detail ? (
        <>
          <span className="shrink-0 font-semibold text-foreground/85">
            {keyword}
          </span>
          <span
            aria-hidden="true"
            className="shrink-0 text-muted-foreground/60"
          >
            ·
          </span>
          <span className="min-w-0 truncate">{detail}</span>
        </>
      ) : (
        <span className="min-w-0 truncate font-medium text-foreground/85">
          {text}
        </span>
      )}
    </span>
  );
}

function ProjectLink({
  href,
  labels,
  size = "sm",
  iconOnly = false,
  className,
}: {
  href: string;
  labels: Labels;
  size?: "xs" | "sm";
  iconOnly?: boolean;
  className?: string;
}) {
  const isGithub = href.includes("github.com");
  const label = isGithub ? labels.viewGithub : labels.viewSite;

  if (iconOnly) {
    return (
      <Button
        asChild
        variant="outline"
        size="icon-sm"
        className={cn(
          "size-6.5 shrink-0 text-muted-foreground hover:text-foreground [&_svg:not([class*='size-'])]:size-3.5",
          className,
        )}
      >
        <Link
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={label}
          title={label}
        >
          {isGithub ? <Github /> : <ExternalLink />}
        </Link>
      </Button>
    );
  }

  return (
    <Button
      asChild
      variant="outline"
      size={size}
      className={cn(
        "shrink-0",
        size === "xs" &&
          "h-6.5 gap-1 px-2 text-[11px] [&_svg:not([class*='size-'])]:size-3",
        className,
      )}
    >
      <Link href={href} target="_blank" rel="noreferrer">
        {isGithub ? <Github /> : <ExternalLink />}
        {label}
      </Link>
    </Button>
  );
}

type Labels = {
  viewSite: string;
  viewGithub: string;
  viewDetail: string;
  detailHint: string;
};

function ProjectCard({ p, labels }: { p: ProjectItem; labels: Labels }) {
  return (
    <Card className="group flex h-full min-w-0 flex-col gap-0 overflow-hidden py-0 transition-[border-color,box-shadow] duration-200 hover:border-foreground/20 hover:shadow-[var(--shadow-card-hover)]">
      <Dialog>
        <DialogTrigger asChild>
          <button
            type="button"
            title={labels.detailHint}
            className="group/thumb relative block w-full cursor-pointer overflow-hidden border-b border-black/[0.06] bg-muted/30 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring dark:border-white/[0.08]"
          >
            <Image
              unoptimized
              src={p.poster}
              alt={p.title}
              width={640}
              height={360}
              className="aspect-video w-full object-cover object-top transition-transform duration-300 ease-out group-hover/thumb:scale-[1.03]"
            />
            {p.recording && (
              <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                <Play className="size-2.5 translate-x-[0.5px] fill-current" />
                {labels.viewDetail}
              </span>
            )}
          </button>
        </DialogTrigger>
        <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-4xl">
          <DialogHeader>
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <DialogTitle className="text-xl">{p.title}</DialogTitle>
              {p.meta && <Badge variant="secondary">{p.meta}</Badge>}
            </div>
            <DialogDescription className="text-pretty text-foreground/80">
              {p.description}
            </DialogDescription>
            <PhilosophyBadge
              text={p.philosophy}
              inline
              className="mt-1 w-fit"
            />
          </DialogHeader>
          <div className="overflow-hidden rounded-lg bg-muted/30 outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10">
            <Image
              unoptimized
              src={p.recording ?? p.poster}
              alt={p.title}
              width={1280}
              height={720}
              className="max-h-[70vh] w-full object-contain"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            {p.stacks && p.stacks.length > 0 && (
              <StackChip stackList={p.stacks} max={12} className="min-w-0" />
            )}
            {p.link && (
              <ProjectLink
                href={p.link}
                labels={labels}
                size="sm"
                className={cn(
                  (!p.stacks || p.stacks.length === 0) && "ml-auto",
                )}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      <CardHeader className="gap-0.5 px-3 pt-2.5 pb-0">
        <CardTitle className="truncate text-sm font-semibold leading-snug tracking-tight">
          {p.title}
        </CardTitle>
        {p.meta && (
          <CardDescription className="truncate text-[11px] font-medium">
            {p.meta}
          </CardDescription>
        )}
      </CardHeader>

      <CardContent className="flex-1 px-3 pt-1.5 pb-2.5">
        <p className="m-0 line-clamp-2 text-pretty text-xs leading-relaxed text-muted-foreground">
          {p.description}
        </p>
      </CardContent>

      <CardFooter className="mt-auto min-h-[40px] items-center justify-between gap-1.5 border-t border-border/50 px-2.5 py-2">
        <PhilosophyBadge text={p.philosophy} />
        {p.link && <ProjectLink href={p.link} labels={labels} iconOnly />}
      </CardFooter>
    </Card>
  );
}

export default function ProjectSection() {
  const t = useTranslations("Project");
  const labels: Labels = {
    viewSite: t("viewSite"),
    viewGithub: t("viewGithub"),
    viewDetail: t("viewDetail"),
    detailHint: t("detailHint"),
  };

  const projects: ProjectItem[] = [
    {
      id: "photosorter",
      title: t("photosorter.name"),
      description: t("photosorter.description"),
      philosophy: t("photosorter.philosophy"),
      poster: "/images/project/photosorter.webp",
      link: "https://photosorter.handykang.com",
    },
    {
      id: "handy-writer",
      title: t("handy-writer.name"),
      description: t("handy-writer.description"),
      philosophy: t("handy-writer.philosophy"),
      poster: "/images/project/handy-writer.webp",
      link: "https://github.com/handykang/handy-writer",
      stacks: [
        "Electron",
        "React",
        "Typescript",
        "Tailwind",
        "shadcn",
        "Github",
      ],
    },
    {
      id: "handy-tracer",
      title: t("handy-tracer.name"),
      description: t("handy-tracer.description"),
      philosophy: t("handy-tracer.philosophy"),
      meta: t("handy-tracer.meta"),
      poster: "/images/project/handy-tracer.webp",
      stacks: [
        "ReactNative",
        "Expo",
        "Typescript",
        "cplusplus",
        "OpenCV",
        "Supabase",
      ],
    },
    {
      id: "portfolio-site",
      title: t("portfolio-site.name"),
      description: t("portfolio-site.description"),
      philosophy: t("portfolio-site.philosophy"),
      poster: "/images/project/portfolio-site.webp",
      recording: "/images/project/포트폴리오_웹.gif",
      link: "https://github.com/handykang/kang_portfolio",
      stacks: [
        "React",
        "Typescript",
        "Next-js",
        "shadcn",
        "Tailwind",
        "Github",
      ],
    },
    {
      id: "chulgang25",
      title: t("chulgang25.name"),
      description: t("chulgang25.description"),
      philosophy: t("chulgang25.philosophy"),
      poster: "/images/project/chulgang25.webp",
      recording: "/images/project/출강이오.gif",
      link: "https://www.chulgang25.com/",
      stacks: [
        "React",
        "Typescript",
        "Next-js",
        "shadcn",
        "Tailwind",
        "Github",
      ],
    },
    {
      id: "travel-erp",
      title: t("travel-erp.name"),
      description: t("travel-erp.description"),
      philosophy: t("travel-erp.philosophy"),
      poster: "/images/project/travel-erp.webp",
      recording: "/images/project/그린빈즈_31.gif",
      stacks: [
        "React",
        "Typescript",
        "Next-js",
        "NextUI",
        "Tailwind",
        "Prisma",
        "graphql",
        "postgresql",
        "Amplify",
        "Github",
      ],
    },
    {
      id: "golf-lesson-platform",
      title: t("golf-lesson-platform.name"),
      description: t("golf-lesson-platform.description"),
      philosophy: t("golf-lesson-platform.philosophy"),
      poster: "/images/project/golf-lesson-platform.webp",
      recording: "/images/project/라운드인_앱.gif",
      stacks: [
        "React",
        "Typescript",
        "Next-js",
        "Tailwind",
        "MUI",
        "flutter",
        "dart",
        "Github",
      ],
    },
    {
      id: "dr-folio",
      title: t("dr-folio.name"),
      description: t("dr-folio.description"),
      philosophy: t("dr-folio.philosophy"),
      poster: "/images/project/dr-folio.webp",
      recording: "/images/project/티맥스_웹.gif",
      stacks: [
        "React",
        "Typescript",
        "MUI",
        "Webpack",
        "Github",
        "Plotly",
        "Babel",
        "GithubPage",
      ],
      link: "https://dr-folio.github.io/",
    },
  ];

  return (
    <SectionLayout id="Project" title="Project" description={t("subtitle")}>
      <div className="@container">
        <div className="grid grid-cols-1 gap-3.5 @lg:grid-cols-2 @3xl:grid-cols-3 @5xl:grid-cols-4 @6xl:grid-cols-5">
          {projects.map((p) => (
            <motion.div key={p.id} variants={itemVariants} className="min-w-0">
              <TiltCard max={3} className="h-full rounded-xl">
                <ProjectCard p={p} labels={labels} />
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </div>
    </SectionLayout>
  );
}
