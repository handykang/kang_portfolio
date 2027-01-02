export const SECTION_IDS = [
  "Career",
  "Project",
  "Activity",
  "Achievements",
  "Experience",
] as const;

export type SectionId = (typeof SECTION_IDS)[number];
