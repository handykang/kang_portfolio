import type { Slide } from "@/components/ui/carousel";

type Career = {
  id: "coupang-play" | "gaudiolab" | "tmax" | "carchap";
  role: string;
  /** 첫 화면 커리어 카드에 나오는 표기 */
  summary: { position: string; team: string; period: string };
  period: string;
  logo: string;
  /** 로고마다 여백이 달라 크기를 맞춘다 */
  logoClassName: string;
  links: { title: string; href: string }[];
  slides?: Slide[];
};

const slide = (
  file: string,
  alt: string,
  [width, height]: [number, number],
  tags: string[],
): Slide => ({
  src: file.startsWith("/") ? file : `/images/company/${file}`,
  alt,
  width,
  height,
  tags,
});

/** 최근 회사부터 */
export const CAREERS: Career[] = [
  {
    id: "coupang-play",
    role: "Sr.Frontend Engineer",
    period: "2025.10 - current",
    summary: {
      position: "Sr.Frontend Engineer",
      team: "CoupangPlay Monetization",
      period: "2025.10 ~ current",
    },
    logo: "/images/company/coupang-play.webp",
    logoClassName: "scale-110",
    links: [{ title: "Homepage", href: "https://www.coupangplay.com/" }],
  },
  {
    id: "gaudiolab",
    role: "Lead Frontend Engineer",
    period: "2022.07 - 2025.09",
    summary: {
      position: "Lead Frontend Engineer",
      team: "Service & AI",
      period: "2022.07 ~ 2025.09",
    },
    logo: "/images/company/gaudiolab.webp",
    logoClassName: "scale-125",
    links: [
      { title: "Homepage", href: "https://www.gaudiolab.com/" },
      {
        title: "Youtube",
        href: "https://www.youtube.com/results?search_query=%EA%B0%80%EC%9A%B0%EB%94%94%EC%98%A4%EB%9E%A9",
      },
    ],
    slides: [
      slide(
        "/video/gaudio_studio.mp4",
        "Gaudio Lab - video",
        [1280, 720],
        ["Gaudio Studio", "Web Media Editor", "Audio Processing"],
      ),
      slide(
        "gaudiolab-detail-1.mp4",
        "Gaudio Lab - Detail 1",
        [1076, 770],
        ["Gaudio Studio Pro", "Web Media Editor", "Audio Processing"],
      ),
      slide(
        "gaudiolab-detail-2.mp4",
        "Gaudio Lab - Detail 2",
        [1280, 838],
        ["Gaudio Studio Pro", "Web Media Editor", "Local-first App"],
      ),
      slide(
        "gaudiolab-detail-3.mp4",
        "Gaudio Lab - Detail 3",
        [1242, 648],
        ["Gaudio Text Sync", "Web Media Editor", "Audio Processing"],
      ),
      slide(
        "gaudiolab-detail-4.mp4",
        "Gaudio Lab - Detail 4",
        [1280, 728],
        ["Homepage", "Homepage CMS", "Design System"],
      ),
      slide(
        "gaudiolab-detail-5.mp4",
        "Gaudio Lab - Detail 5",
        [1280, 698],
        ["Homepage", "Homepage CMS", "Puck Editor"],
      ),
      slide(
        "gaudiolab-detail-6.mp4",
        "Gaudio Lab - Detail 6",
        [1280, 764],
        ["Gaudio Studio", "Web Player", "Recording", "FFmpeg"],
      ),
    ],
  },
  {
    id: "tmax",
    role: "Research Engineer",
    period: "2020.02 - 2022.06",
    summary: {
      position: "Research Engineer",
      team: "Business Intelligence Platform",
      period: "2020.02 ~ 2022.06",
    },
    logo: "/images/company/tmax.png",
    logoClassName: "scale-[1.9]",
    links: [{ title: "Homepage", href: "https://www.tmaxsoft.com/" }],
    slides: [
      slide(
        "tmax-detail-1.mp4",
        "Tmax - Detail 1",
        [1280, 656],
        ["HyperData", "Data Analysis", "Data Visualization"],
      ),
      slide(
        "tmax-detail-4.mp4",
        "Tmax - Detail 4",
        [1280, 662],
        ["HyperData", "Data Analysis", "Data export"],
      ),
      slide(
        "tmax-detail-2.mp4",
        "Tmax - Detail 2",
        [860, 574],
        ["HyperData", "Data Visualization", "Chart"],
      ),
      slide(
        "tmax-detail-3.mp4",
        "Tmax - Detail 3",
        [866, 718],
        ["HyperData", "Data Visualization", "Chart", "Filtering"],
      ),
      slide(
        "tmax-detail-5.mp4",
        "Tmax - Detail 5",
        [1280, 374],
        ["HyperData", "Data Analysis", "Data Visualization", "No-code"],
      ),
    ],
  },
  {
    id: "carchap",
    role: "CTO & Co-founder",
    period: "2018.12 - 2020.05",
    summary: {
      position: "CTO & Co-founder",
      team: "Integrated Mobility",
      period: "2018.12 ~ 2020.05",
    },
    logo: "/images/company/carchap.webp",
    logoClassName: "scale-115",
    links: [
      { title: "Homepage", href: "https://www.carchapapp.com/" },
      {
        title: "Youtube",
        href: "https://www.youtube.com/results?search_query=%EC%B9%B4%EC%B0%B9",
      },
    ],
    slides: [
      slide(
        "/video/carchap_service.mp4",
        "Carchap - video",
        [1280, 720],
        ["Carchap", "Mobile App", "Transportation"],
      ),
      slide(
        "carchap-detail-1.webp",
        "Carchap - Detail 1",
        [797, 652],
        ["Carchap", "Mobile App", "Android"],
      ),
      slide(
        "carchap-detail-2.webp",
        "Carchap - Detail 2",
        [776, 695],
        ["Carchap", "Mobile App", "IOS"],
      ),
    ],
  },
];
