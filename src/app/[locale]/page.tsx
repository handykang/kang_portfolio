import { setRequestLocale } from "next-intl/server";
import { AchievementsSection } from "@/feature/portfolio/ui/achievements-section";
import { ActivitySection } from "@/feature/portfolio/ui/activity-section";
import { CareerSection } from "@/feature/portfolio/ui/career-section";
import { ExperienceSection } from "@/feature/portfolio/ui/experience-section";
import { HeroSection } from "@/feature/portfolio/ui/hero-section";
import { ProjectSection } from "@/feature/portfolio/ui/project-section";
import type { LOCALES } from "@/i18n/constant";
import { MobileSectionNav } from "@/shared/ui/mobile-section-nav";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof LOCALES)[number]);

  return (
    <div className="mb-20 flex flex-col gap-10 px-4 pb-8 sm:px-8 md:pt-8">
      <MobileSectionNav />
      <HeroSection />
      <CareerSection />
      <ProjectSection />
      <ActivitySection />
      <AchievementsSection />
      <ExperienceSection />
    </div>
  );
}
