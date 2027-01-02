import {
  Briefcase,
  FolderKanban,
  History,
  type LucideIcon,
  Trophy,
  Wrench,
} from "lucide-react";
import type { SectionId } from "@/shared/config/sections";

export const SECTION_ICONS: Record<SectionId, LucideIcon> = {
  Career: Briefcase,
  Project: FolderKanban,
  Activity: Wrench,
  Achievements: Trophy,
  Experience: History,
};
