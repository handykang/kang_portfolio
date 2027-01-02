import type { MediaSource } from "@/components/ui/media";

type Media = Omit<MediaSource, "alt">;

export type Project = {
  id:
    | "photosorter"
    | "handy-writer"
    | "handy-tracer"
    | "portfolio-site"
    | "chulgang25"
    | "travel-erp"
    | "golf-lesson-platform"
    | "dr-folio";
  /** 상세 창에 크게 나오는 원본. 카드는 같은 이름의 800px 판을 쓴다. */
  poster: Media;
  thumbnail?: string;
  /** 화면 녹화. 상세 창을 열 때만 받는다. */
  recording?: Media;
  link?: string;
  stacks?: string[];
};

const poster = (id: Project["id"], width: number, height: number) => ({
  poster: { src: `/images/project/${id}.webp`, width, height },
  thumbnail: `/images/project/${id}-800.webp`,
});

const recording = (id: Project["id"], width: number, height: number) => ({
  recording: { src: `/images/project/${id}.mp4`, width, height },
});

export const PROJECTS: Project[] = [
  {
    id: "photosorter",
    ...poster("photosorter", 1280, 720),
    link: "https://photosorter.handykang.com",
  },
  {
    id: "handy-writer",
    ...poster("handy-writer", 1440, 900),
    link: "https://github.com/handykang/handy-writer",
    stacks: ["Electron", "React", "Typescript", "Tailwind", "shadcn", "Github"],
  },
  {
    id: "handy-tracer",
    ...poster("handy-tracer", 1280, 720),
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
    ...poster("portfolio-site", 1280, 712),
    ...recording("portfolio-site", 1280, 712),
    link: "https://github.com/handykang/kang_portfolio",
    stacks: ["React", "Typescript", "Next-js", "shadcn", "Tailwind", "Github"],
  },
  {
    id: "chulgang25",
    ...poster("chulgang25", 1100, 798),
    ...recording("chulgang25", 1100, 798),
    link: "https://www.chulgang25.com/",
    stacks: ["React", "Typescript", "Next-js", "shadcn", "Tailwind", "Github"],
  },
  {
    id: "travel-erp",
    ...poster("travel-erp", 1216, 784),
    ...recording("travel-erp", 1216, 784),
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
    poster: {
      src: "/images/project/golf-lesson-platform.webp",
      width: 640,
      height: 380,
    },
    ...recording("golf-lesson-platform", 640, 380),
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
    poster: { src: "/images/project/dr-folio.webp", width: 640, height: 350 },
    ...recording("dr-folio", 640, 350),
    link: "https://dr-folio.github.io/",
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
  },
];
