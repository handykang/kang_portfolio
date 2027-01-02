import type { MediaSource } from "@/components/ui/media";

type Evidence = Omit<MediaSource, "alt">;

type Award = {
  name: string;
  grade: string;
  details: string;
  images?: Evidence[];
};

const award = (file: string, width: number, height: number): Evidence => ({
  src: `/images/award/${file}.webp`,
  width,
  height,
});

const certificate = (
  file: string,
  width: number,
  height: number,
): Evidence => ({ src: `/images/certificate/${file}.webp`, width, height });

export const AWARDS: { year: string; entries: Award[] }[] = [
  {
    year: "2026",
    entries: [
      {
        name: "2026 세종도서 학술부문",
        grade: "선정도서",
        details:
          "『리액트, Next.js로 완성하는 프론트엔드』(영진닷컴) — 한국출판문화산업진흥원 선정",
        images: [award("sejongBook2026", 1024, 680)],
      },
    ],
  },
  {
    year: "2023",
    entries: [
      {
        name: "가우디오랩",
        grade: "PIETTIC 중 Integrity 수상",
        details: "신뢰도 높은 협업, 높은 수준의 업무수행으로 인한 수상",
      },
    ],
  },
  {
    year: "2021",
    entries: [
      {
        name: "티맥스 표창장",
        grade: "우수사원상",
        details: "시각화·통계 플랫폼 관련 공로",
        images: [award("tmaxAward2021", 960, 1280)],
      },
      {
        name: "우리은행 온택트 공모전",
        grade: "우수상",
        details: "DR.폴리오: 금융공학 모델 + AI 기반 포트폴리오 생성·추천",
        images: [award("wooribangAward", 1080, 1440)],
      },
    ],
  },
  {
    year: "2019",
    entries: [
      {
        name: "청년 스타트업 어워즈, 경기도 대학생 융합 창업지원 공모전, 흑석캠퍼스타운 창업경진대회, 스마트시티즌 챌린지 외",
        grade: "대상, S등급, 대상, 최우수상 외",
        details: "카찹: 통합 모빌리티 플랫폼",
        images: [
          award("startupAward", 720, 960),
          award("gyeonggiAward", 720, 960),
          award("campusTownAward", 960, 720),
          award("smartCitizenAward", 720, 960),
          award("STU_Award", 534, 733),
        ],
      },
    ],
  },
  {
    year: "2018",
    entries: [
      {
        name: "한국통신학회 추계종합학술발표회",
        grade: "우수논문상",
        details: "[UC-LAB] GAN + DNN 기반 Anomaly Detection 연구",
        images: [
          award("bestPaper2018", 1080, 1440),
          award("poster", 844, 1034),
        ],
      },
    ],
  },
];

export const CERTIFICATIONS: { title: string; images: Evidence[] }[] = [
  {
    title: "정보처리기사 & 산업기사",
    images: [
      certificate("InformationProcessingEngineer", 958, 1414),
      certificate("InformationProcessingIndustryEngineer", 1062, 1504),
    ],
  },
  {
    title: "정보기기운용기능사",
    images: [
      certificate("InformationEquipmentManagementTechnician", 1064, 1496),
    ],
  },
  {
    title: "SQLD, ADSP",
    images: [certificate("sqld", 1044, 1494), certificate("adsp", 1066, 1496)],
  },
];
