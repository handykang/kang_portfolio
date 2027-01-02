import { BadgeCheck, Image as ImageIcon, Trophy } from "lucide-react";
import { useTranslations } from "next-intl";
import { AccordionItem } from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button-variants";
import { Carousel } from "@/components/ui/carousel";
import { Dialog } from "@/components/ui/dialog";
import { Media, type MediaSource } from "@/components/ui/media";
import { AWARDS, CERTIFICATIONS } from "../model/achievements";
import { SectionLayout } from "./section-layout";

export function AchievementsSection() {
  const t = useTranslations("Achievements");

  return (
    <SectionLayout id="Achievements" description={t("subtitle")}>
      <div>
        <AccordionItem
          icon={Trophy}
          title="Awards"
          defaultOpen
          className="space-y-6"
        >
          {AWARDS.map(({ year, entries }) => (
            <div key={year} className="space-y-2">
              <h4 className="font-semibold text-muted-foreground tabular-nums">
                {year}
              </h4>
              <ul className="space-y-2 pl-4">
                {entries.map(({ name, grade, details, images }) => (
                  <li key={name} className="flex items-start gap-2">
                    <div className="flex-1">
                      <p className="font-medium">
                        {name} <span className="mx-1">-</span> {grade}
                      </p>
                      <p className="mt-0.5 text-muted-foreground">{details}</p>
                    </div>
                    {images && <EvidenceDialog title={name} images={images} />}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </AccordionItem>
        <AccordionItem icon={BadgeCheck} title="Certifications">
          <ul className="space-y-2 pl-4">
            {CERTIFICATIONS.map(({ title, images }) => (
              <li key={title} className="flex items-center gap-2">
                <p className="flex-1 font-medium">{title}</p>
                <EvidenceDialog title={title} images={images} />
              </li>
            ))}
          </ul>
        </AccordionItem>
      </div>
    </SectionLayout>
  );
}

function EvidenceDialog({
  title,
  images,
}: {
  title: string;
  images: Omit<MediaSource, "alt">[];
}) {
  const [first, ...rest] = images;
  return (
    <Dialog
      trigger={
        <>
          <ImageIcon />
          View
        </>
      }
      triggerClassName={buttonVariants({ variant: "outline", size: "xs" })}
      title={title}
      className="sm:max-w-xl"
    >
      {rest.length > 0 ? (
        <Carousel
          slides={images.map((image) => ({ ...image, alt: title }))}
          aspectClassName="h-[65dvh]"
        />
      ) : (
        <Media
          {...first}
          alt={title}
          className="h-auto max-h-[70dvh] w-full rounded-lg object-contain"
        />
      )}
    </Dialog>
  );
}
