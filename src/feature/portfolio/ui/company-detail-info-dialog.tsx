"use client";

import { Images } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface CompanyDetailInfoDialogProps {
  company: string;
  companyLabel: string;
}

export default function CompanyDetailInfoDialog({
  company,
  companyLabel,
}: CompanyDetailInfoDialogProps) {
  const t = useTranslations("Career");
  const companyDetailInfo: Record<
    string,
    { src: string; alt: string; tag?: string[] }[]
  > = {
    carchap: [
      {
        src: "/video/carchap_service.mp4",
        alt: "Carchap - video ",
        tag: ["Carchap", "Mobile App", "Transportation"],
      },
      {
        src: "/images/company/carchap-detail-1.png",
        alt: "Carchap - Detail 1 ",
        tag: ["Carchap", "Mobile App", "Android"],
      },
      {
        src: "/images/company/carchap-detail-2.png",
        alt: "Carchap - Detail 1 ",
        tag: ["Carchap", "Mobile App", "IOS"],
      },
    ],
    tmax: [
      {
        src: "/images/company/tmax-detail-1.gif",
        alt: "Tmax - Detail 1 ",
        tag: ["HyperData", "Data Analysis", "Data Visualization"],
      },
      {
        src: "/images/company/tmax-detail-4.gif",
        alt: "Tmax - Detail 4",
        tag: ["HyperData", "Data Analysis", "Data export"],
      },
      {
        src: "/images/company/tmax-detail-2.gif",
        alt: "Tmax - Detail 2",
        tag: ["HyperData", "Data Visualization", "Chart"],
      },
      {
        src: "/images/company/tmax-detail-3.gif",
        alt: "Tmax - Detail 3",
        tag: ["HyperData", "Data Visualization", "Chart", "Filtering"],
      },

      {
        src: "/images/company/tmax-detail-5.gif",
        alt: "Tmax - Detail 5",
        tag: ["HyperData", "Data Analysis", "Data Visualization", "No-code"],
      },
    ],
    gaudiolab: [
      {
        src: "/video/gaudio_studio.mp4",
        alt: "Gaudio Lab - video ",
        tag: ["Gaudio Studio", "Web Media Editor", "Audio Processing"],
      },
      {
        src: "/images/company/gaudiolab-detail-1.gif",
        alt: "Gaudio Lab - Detail 1 ",
        tag: ["Gaudio Studio Pro", "Web Media Editor", "Audio Processing"],
      },
      {
        src: "/images/company/gaudiolab-detail-2.gif",
        alt: "Gaudio Lab - Detail 2",
        tag: ["Gaudio Studio Pro", "Web Media Editor", "Local-first App"],
      },
      {
        src: "/images/company/gaudiolab-detail-3.gif",
        alt: "Gaudio Lab - Detail 3",
        tag: ["Gaudio Text Sync", "Web Media Editor", "Audio Processing"],
      },
      {
        src: "/images/company/gaudiolab-detail-4.gif",
        alt: "Gaudio Lab - Detail 4",
        tag: ["Homepage", "Homepage CMS", "Design System"],
      },
      {
        src: "/images/company/gaudiolab-detail-5.gif",
        alt: "Gaudio Lab - Detail 5",
        tag: ["Homepage", "Homepage CMS", "Puck Editor"],
      },
      {
        src: "/images/company/gaudiolab-detail-6.gif",
        alt: "Gaudio Lab - Detail 6",
        tag: ["Gaudio Studio", "Web Player", "Recording", "FFmpeg"],
      },
    ],
  } as const;

  const targetCompanyDetailInfo = companyDetailInfo[company] ?? [];

  if (
    !Array.isArray(targetCompanyDetailInfo) ||
    targetCompanyDetailInfo.length === 0
  ) {
    return null;
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="xs">
          <Images />
          Detail
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{companyLabel}</DialogTitle>
          <DialogDescription>{t("detail.description")}</DialogDescription>
        </DialogHeader>
        <div className="w-full px-10">
          <Carousel className="w-full">
            <CarouselContent>
              {targetCompanyDetailInfo.map((item) => (
                <CarouselItem key={item.src}>
                  <div className="overflow-hidden rounded-lg bg-muted/30 outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10">
                    {item.src.endsWith(".mp4") ? (
                      <video
                        className="aspect-video w-full select-none object-contain"
                        src={item.src}
                        controls
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        width={520}
                      />
                    ) : (
                      <Image
                        className="aspect-video w-full select-none object-contain"
                        src={item.src}
                        alt={item.alt}
                        width={520}
                        height={390}
                      />
                    )}
                  </div>

                  {item.tag && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {item.tag.map((tag) => (
                        <Badge key={tag} variant="outline">
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="-left-9" />
            <CarouselNext className="-right-9" />
          </Carousel>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" size="sm">
              Close
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
