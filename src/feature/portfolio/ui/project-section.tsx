import { ExternalLink, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { GithubLogo } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Media } from "@/components/ui/media";
import { cn } from "@/lib/utils";
import { TiltCard } from "@/shared/motion/effects";
import { PROJECTS, type Project } from "../model/projects";
import { SectionLayout } from "./section-layout";
import { StackIcons } from "./stack-icons";

export function ProjectSection() {
  const t = useTranslations("Project");

  return (
    <SectionLayout id="Project" description={t("subtitle")}>
      <div className="@container">
        <div className="grid grid-cols-1 gap-3.5 @lg:grid-cols-2 @3xl:grid-cols-3 @5xl:grid-cols-4 @6xl:grid-cols-5">
          {PROJECTS.map((project) => (
            <TiltCard key={project.id} max={3} className="h-full rounded-xl">
              <ProjectCard project={project} />
            </TiltCard>
          ))}
        </div>
      </div>
    </SectionLayout>
  );
}

function useProjectText(id: Project["id"]) {
  const t = useTranslations("Project");
  const metaKey = `${id}.meta`;
  return {
    title: t(`${id}.name`),
    description: t(`${id}.description`),
    philosophy: t(`${id}.philosophy`),
    meta: t.has(metaKey as never) ? t(metaKey as never) : undefined,
  };
}

function ProjectCard({ project }: { project: Project }) {
  const { title, description, philosophy, meta } = useProjectText(project.id);

  return (
    <Card className="h-full min-w-0 gap-0 overflow-hidden py-0 transition-[border-color,box-shadow] duration-200 hover:border-foreground/20 hover:shadow-[var(--shadow-card-hover)]">
      <ProjectDialog project={project} />
      <div className="flex-1 px-3 pt-2.5 pb-2.5">
        <h3 className="truncate text-sm leading-snug font-semibold tracking-tight">
          {title}
        </h3>
        {meta && (
          <p className="truncate text-[11px] font-medium text-muted-foreground">
            {meta}
          </p>
        )}
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-pretty text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="flex min-h-11 items-center justify-between gap-1.5 border-t border-border/50 px-2.5">
        <PhilosophyBadge text={philosophy} className="text-[10px]" />
        {project.link && <ProjectLink href={project.link} iconOnly />}
      </div>
    </Card>
  );
}

function ProjectDialog({ project }: { project: Project }) {
  const t = useTranslations("Project");
  const { title, description, philosophy, meta } = useProjectText(project.id);
  const { poster, thumbnail = poster.src, recording, stacks, link } = project;

  return (
    <Dialog
      triggerTitle={t("detailHint")}
      triggerClassName="group/thumb relative block w-full cursor-pointer overflow-hidden border-b border-black/[0.06] bg-muted/30 outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset dark:border-white/[0.08]"
      trigger={
        <>
          {/* biome-ignore lint/performance/noImgElement: 이미 줄여 둔 이미지 */}
          <img
            src={thumbnail}
            alt={title}
            width={640}
            height={360}
            loading="lazy"
            decoding="async"
            className="aspect-video w-full object-cover object-top transition-[scale] duration-300 ease-out group-hover/thumb:scale-[1.03]"
          />
          {recording && (
            <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md bg-black/75 px-1.5 py-0.5 text-[10px] font-medium text-white">
              <Play className="size-2.5 fill-current" />
              {t("viewDetail")}
            </span>
          )}
        </>
      }
      title={title}
      titleExtra={meta && <Badge>{meta}</Badge>}
      description={description}
      className="sm:max-w-4xl"
    >
      <PhilosophyBadge text={philosophy} className="-mt-2 w-fit text-xs" />
      <div className="overflow-hidden rounded-lg bg-muted/30 outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10">
        <Media
          {...(recording ?? poster)}
          alt={title}
          className="h-auto max-h-[65dvh] w-full object-contain"
        />
      </div>
      {(stacks || link) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {stacks && <StackIcons names={stacks} className="min-w-0" />}
          {link && <ProjectLink href={link} className="ml-auto" />}
        </div>
      )}
    </Dialog>
  );
}

/** "키워드 · 설명" */
function PhilosophyBadge({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const [keyword, detail] = text.split(" · ");
  return (
    <p
      title={text}
      className={cn(
        "min-w-0 truncate rounded-md border border-border/70 bg-muted/50 px-1.5 py-0.5 leading-5 text-muted-foreground",
        className,
      )}
    >
      <span className="font-semibold text-foreground/85">{keyword}</span>
      {detail && ` · ${detail}`}
    </p>
  );
}

function ProjectLink({
  href,
  iconOnly = false,
  className,
}: {
  href: string;
  iconOnly?: boolean;
  className?: string;
}) {
  const t = useTranslations("Project");
  const isGithub = href.includes("github.com");
  const label = t(isGithub ? "viewGithub" : "viewSite");
  const Icon = isGithub ? GithubLogo : ExternalLink;

  return (
    <ButtonLink
      href={href}
      variant="outline"
      size={iconOnly ? "icon-sm" : "sm"}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      className={cn(iconOnly && "size-7 text-muted-foreground", className)}
    >
      <Icon className={iconOnly ? "size-3.5" : undefined} />
      {!iconOnly && label}
    </ButtonLink>
  );
}
