import {
  Clapperboard,
  FileText,
  GitBranch,
  Link as LinkIcon,
  Rss,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { AccordionItem } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { LINKS } from "@/shared/config/links";
import { SectionLayout } from "./section-layout";

type Entry = {
  title: string;
  desc: string;
  href: string;
  badge?: { label: string; href: string };
};

export function ActivitySection() {
  const t = useTranslations("Activity");

  return (
    <SectionLayout id="Activity" description={t("subtitle")}>
      <div>
        <AccordionItem
          icon={GitBranch}
          title={t("group.opensource")}
          defaultOpen
        >
          <EntryList
            entries={[
              {
                title: "wavesurfer.js",
                desc: t("opensource.wavesurfer"),
                href: "https://github.com/katspaugh/wavesurfer.js",
              },
              {
                title: "handy-snippets",
                desc: t("opensource.handy-snippets"),
                href: `${LINKS.github}/handy-snippets`,
              },
            ]}
          />
        </AccordionItem>
        <AccordionItem
          icon={FileText}
          title={t("group.publication")}
          defaultOpen
        >
          <EntryList
            entries={[
              {
                title: t("publication.graduation-paper.title"),
                desc: t("publication.graduation-paper.desc"),
                href: "https://www.dbpia.co.kr/journal/articleDetail?nodeId=NODE07565090",
              },
              {
                title: t("publication.book.title"),
                desc: t("publication.book.desc"),
                href: LINKS.book,
                badge: {
                  label: t("publication.book.badge"),
                  href: "https://www.kpipa.or.kr/p/g1_2/2146",
                },
              },
            ]}
          />
        </AccordionItem>
        <AccordionItem icon={Clapperboard} title={t("group.lecture")}>
          <EntryList
            entries={[
              {
                title: t("lecture.title"),
                desc: t("lecture.desc"),
                href: "https://www.youtube.com/watch?v=-UqdwtSixzA",
              },
            ]}
          />
        </AccordionItem>
        <AccordionItem icon={Rss} title={t("group.blog")} className="space-y-4">
          <EntryList
            entries={[
              {
                title: "Tistory",
                desc: t("blog.description"),
                href: LINKS.blogDevCategory,
              },
            ]}
          />
          <iframe
            title={t("blog.iframeTitle")}
            src={LINKS.blogDevCategory}
            loading="lazy"
            className="min-h-[400px] w-full rounded-md border"
          />
        </AccordionItem>
      </div>
    </SectionLayout>
  );
}

function EntryList({ entries }: { entries: Entry[] }) {
  return (
    <ul className="space-y-1 pl-4">
      {entries.map(({ title, desc, href, badge }) => (
        <li key={title} className="flex items-center gap-2">
          <p className="flex flex-1 flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-medium">{title}</span>
            <span className="text-secondary-foreground">| {desc}</span>
            {badge && (
              <a
                href={badge.href}
                target="_blank"
                rel="noreferrer"
                className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Badge>{badge.label}</Badge>
              </a>
            )}
          </p>
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={title}
            className="-mr-2 rounded-md p-2 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <LinkIcon className="size-4" />
          </a>
        </li>
      ))}
    </ul>
  );
}
