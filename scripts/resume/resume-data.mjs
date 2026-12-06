// 이력서 내용. 고친 뒤 `pnpm resume`으로 public/resume/*.pdf 를 다시 만든다.
// 링크는 [텍스트](주소) 형태로 쓰면 PDF에서 클릭할 수 있는 링크가 된다.

const LINKS = {
  site: "https://portfolio.handykang.com",
  github: "https://github.com/handykang",
  blog: "https://all-dev-kang.tistory.com/category/%EA%B0%9C%EB%B0%9C",
  wavesurfer:
    "https://all-dev-kang.tistory.com/entry/Audio-%EC%98%A4%EB%94%94%EC%98%A4%EB%A5%BC-%EB%88%88%EC%9C%BC%EB%A1%9C-%EB%B3%B4%EB%8A%94-2%EA%B0%80%EC%A7%80-%EB%B0%A9%EB%B2%95peaks%EC%99%80-wavesurfer#%EC%BB%A8%ED%8A%B8%EB%A6%AC%EB%B7%B0%ED%84%B0%EA%B0%80-%EB%90%98%EC%96%B4%EB%B3%B4%EC%9E%90",
  snippets:
    "https://marketplace.visualstudio.com/items?itemName=handy-kang.handy-snippets",
  thesis: "https://www.dbpia.co.kr/journal/articleDetail?nodeId=NODE07565090",
  book: "https://product.kyobobook.co.kr/detail/S000218081064",
  uclab: "http://uclab.cau.ac.kr/",
  handyWriter: "https://github.com/handykang/handy-writer",
  chulgang25: "https://www.chulgang25.com/",
};

/** @type {Record<"ko" | "en", any>} */
export const RESUME = {
  ko: {
    lang: "ko",
    title: "강경석 | 이력서",
    intro: [
      "모빌리티, 미디어, OTT 도메인에서 다양한 서비스를 경험하며, 편리함을 추구하는 개발 철학을 실천해온 9년차 소프트웨어 엔지니어 강경석(핸디)입니다.",
      "스타트업 창업부터 팀 구성, 팀원으로의 참여, 프론트엔드 팀 리드까지 다양한 역할을 수행하며, 협업과 기술 공유의 문화를 중요하게 생각해왔습니다.",
      "최소한의 코드로 최대의 문제를 해결하는 것을 목표로, 효율적이고 유지보수가 쉬운 코드를 추구합니다.",
      "기술 블로그, 깃허브, 저서를 통해 프론트엔드를 중심으로 개발 전반에 대한 내용을 꾸준히 기록하고 공유하고 있습니다.",
    ],
    contacts: [
      ["사이트", `[portfolio.handykang.com](${LINKS.site})`],
      ["깃허브", `[github.com/handykang](${LINKS.github})`],
      ["블로그", `[all-dev-kang.tistory.com](${LINKS.blog}) (70만 뷰)`],
      ["이메일", "handy.kang.dev@gmail.com"],
      ["연락처", "010-6626-1491"],
    ],
    sections: [
      {
        title: "Careers",
        groups: [
          {
            heading: "쿠팡플레이(Coupang Play)",
            sub: "시니어 프론트엔드 엔지니어, Monetization 팀 | 2025.10 ~ 재직",
            items: [
              "OTT 결제·구독·수익화 웹/앱 프론트엔드 개발",
              "프론트엔드 모노레포 구성 및 프로젝트 이관 작업",
              "레거시 JavaScript 코드의 TypeScript 마이그레이션",
              "팀 업무 효율화를 위한 내부 툴 개발",
            ],
          },
          {
            heading: "가우디오랩(Gaudio Lab)",
            sub: "프론트엔드 리드 개발자 | 2022.07 ~ 2025.09 (3y 3m)",
            items: [
              "오디오 AI 기술을 활용한 웹 기반 제품 개발 리딩",
              "Web Audio API, AudioWorklet, Web Worker 등을 활용한 미디어 기술 개발",
              "오디오 데이터 가공 및 AI 모델 서빙을 위한 내부 ETL 도구 설계 및 개발",
              "프론트엔드 아키텍처 방향 제시 및 일정 수립, 업무 분담 등 팀 운영 전반에 대한 리딩",
            ],
          },
          {
            heading: "티맥스 티베로 / 티맥스비아이 (TmaxTibero / TmaxBI)",
            sub: "연구원 | 2020.02 ~ 2022.06 (2y 5m)",
            items: [
              "HyperData 분석 UI 리뉴얼 주도, React, TypeScript 기반으로 설계 및 구현",
              "React, TypeScript 기반 대시보드 설계 및 차트 시각화 컴포넌트 20+종 개발",
              "ipywidgets + Jupyter 기반 No-code 통계 툴 제작",
            ],
          },
          {
            heading: "카찹(carChap)",
            sub: "안드로이드 개발자 겸 공동 창업자(Co-founder) | 2018.12 ~ 2020.05 (1y 6m)",
            items: [
              "통합 모빌리티 앱 ‘CarChap’ 기획 및 개발 → 20만 다운로드 달성 및 시드 투자 유치",
              "위치 기반 호출, 경로 탐색, 실시간 교통 기능 단독 구현 (Java/Kotlin 기반)",
              "창업 멤버로 서비스 목표 수립, 피봇 전략, 린 MVP 검증까지 전 과정 리딩",
            ],
          },
        ],
      },
      {
        title: "TechStacks",
        groups: [
          {
            items: [
              "Frontend: TypeScript, React.js, Next.js, React Native, Flutter",
              "Audio/Media: Web Audio API, AudioWorklet, Wasm, Wavesurfer.js (contributor)",
              "Backend/Infra: Firebase, Supabase, Docker, ArgoCD, AWS",
              "Tooling & CI/CD: Git, GitHub Actions, pnpm Workspaces(Monorepo), Vercel, Storybook, Cursor, Claude Code",
            ],
          },
        ],
      },
      {
        title: "Projects",
        groups: [
          {
            heading: "Gaudio Studio | 웹 브라우저 기반 음원 분리 서비스",
            items: [
              "성과: 유료화 전환 성공, 첫 해 매출 3억원, MAU 3만 달성",
              "기술: TypeScript, Next.js, WebAudio API, FFmpeg Wasm",
              "역할: 프론트엔드 아키텍처 설계, 오디오 처리 워크플로우 구축, 리딩",
            ],
          },
          {
            heading:
              "Music Placement | 웹 브라우저 기반 AI 미디어 에디터 서비스",
            items: [
              "성과: B2B 계약 다수 체결, 웹 기반 미디어 에디터 구현",
              "기술: Wavesurfer.js 커스터마이징 및 컨트리뷰션, WebAudio + Wasm",
              "역할: 기술 리딩, 복잡한 오디오 시각화 및 편집 인터페이스 구현",
            ],
          },
          {
            heading: "Gaudio Sing | 원반 음원 노래방 운영 툴",
            items: [
              "성과: 월 N만권 노래 등록, 안정적 서비스 제공 및 유지보수",
              "기술: TypeScript, Next.js, ABAC",
              "역할: 사용자별 권한 제어 로직 설계, 음원 에디팅 기능 구현, 운영 관리 UI 구현",
            ],
          },
          {
            heading: "HyperData | 비즈니스 인텔리전스 서비스",
            items: [
              "성과: 3단계 분석 최적화 → 기존 분석 시간 1/10로 단축",
              "기술: React, TypeScript, ipywidgets, Jupyter",
              "역할: 분석 시나리오 기반 추천 엔진 개발, No-code 통계분석 툴 설계",
            ],
          },
          {
            heading: "CarChap | 앱 기반 통합 모빌리티 서비스",
            items: [
              "성과: MVP 개발, 시드 투자 유치, 20만 다운로드 달성",
              "기술: Android(Kotlin), Firebase, API 통합, 위치기반 서비스",
              "역할: 단독 개발, 아키텍처 설계, 외부 API 통합",
            ],
          },
        ],
      },
      {
        title: "Side Projects",
        groups: [
          {
            heading: `[Handy Writer](${LINKS.handyWriter}) | 로컬 우선 데스크톱 글쓰기 앱`,
            items: [
              "소개: 마크다운으로 저장해 Obsidian·git과 그대로 함께 쓰고, 위키링크·그래프·AI 교정/초안을 지원",
              "기술: Electron, React, TypeScript, Tailwind, shadcn/ui",
            ],
          },
          {
            heading:
              "Handy Tracer | 골프 스윙 분석 모바일 앱 (1인 개발 · 진행 중)",
            items: [
              "소개: 연습 영상에서 스윙 구간을 자동으로 잘라내고 공 궤적을 샷 트레이서처럼 그려 줌, 분석은 전부 온디바이스",
              "기술: React Native, Expo, TypeScript, C++, OpenCV, Supabase",
            ],
          },
          {
            heading: `[출강이오](${LINKS.chulgang25}) | 기업·기관과 출강 업체를 연결하는 플랫폼`,
            items: ["기술: Next.js, React, TypeScript, Tailwind, shadcn/ui"],
          },
        ],
      },
      {
        title: "Activity",
        groups: [
          {
            heading: "OpenSource",
            strong: true,
            items: [
              `[wavesurfer.js](${LINKS.wavesurfer}) | 버그 수정 및 컨트리뷰션`,
              `[handy-snippets](${LINKS.snippets}) | 내부용 커스텀 스니펫 공개, VS Code Extension`,
            ],
          },
          {
            heading: "Publication",
            strong: true,
            items: [
              `[리액트, Next.js로 완성하는 프론트엔드](${LINKS.book}) | 저서, 2026 세종도서 학술부문 선정`,
              `[GAN모델과 DNN모델을 활용한 ANOMALY DETECTION에 관한 연구](${LINKS.thesis}) | 졸업 논문`,
            ],
          },
        ],
      },
      {
        title: "Award &\nCertificate",
        groups: [
          {
            heading: "Award",
            items: [
              "2023 | 가우디오랩 - PIETTIC 중 Integrity 수상(신뢰도 높은 협업, 높은 수준의 업무수행)",
              "2021 | 티맥스 표창장 - 우수사원상, 우리은행 온택트 공모전 - 우수상",
              "2019 | 청년 스타트업 어워즈, 경기도 대학생 융합 창업지원 공모전, 흑석캠퍼스타운 창업경진대회 외 8건",
              "2018 | 한국통신학회 추계종합학술발표회 - 우수논문상",
            ],
          },
          {
            heading: "Certificate",
            items: ["정보처리기사 & 산업기사", "SQLD, ADSP"],
          },
        ],
      },
      {
        title: "Education &\nMilitary Service",
        groups: [
          {
            heading: "Education",
            sub: "중앙대학교, 컴퓨터 공학부 | 2014.03 ~ 2020.02",
            items: [
              `초지능 컴퓨팅 및 통신 네트워크 연구실 ([UCLAB](${LINKS.uclab})) 소속 학부연구생`,
            ],
          },
          {
            heading: "Military Service",
            sub: "병장 만기 전역 | 2015.12 ~ 2017.09",
            items: ["네트워크 운용병, 국방부 네트워크 장비 관리 및 보안점검"],
          },
        ],
      },
    ],
  },

  en: {
    lang: "en",
    title: "Kyeongseok Kang | Resume",
    intro: [
      "I am Kyeongseok Kang (Handy), a software engineer with 9 years of experience building services in the mobility, media and OTT domains, practicing a development philosophy that pursues convenience.",
      "From founding a startup and forming a team, to joining as a team member and leading frontend teams, I have taken on a variety of roles and have consistently valued a culture of collaboration and knowledge sharing.",
      "I aim to solve the greatest problems with the smallest amount of code, pursuing efficient and maintainable code.",
      "I regularly document and share insights about frontend development and beyond through my tech blog, GitHub and my book.",
    ],
    contacts: [
      ["Site", `[portfolio.handykang.com](${LINKS.site})`],
      ["GitHub", `[github.com/handykang](${LINKS.github})`],
      ["Blog", `[all-dev-kang.tistory.com](${LINKS.blog}) (700K views)`],
      ["Email", "handy.kang.dev@gmail.com"],
      ["Phone", "010-6626-1491"],
    ],
    sections: [
      {
        title: "Careers",
        groups: [
          {
            heading: "Coupang Play",
            sub: "Senior Frontend Engineer, Monetization Team | Oct 2025 ~ current",
            items: [
              "Develop web/app frontends for OTT payment, subscription and monetization",
              "Set up the frontend monorepo and migrated projects into it",
              "Migrated legacy JavaScript code to TypeScript",
              "Built internal tools to improve team productivity",
            ],
          },
          {
            heading: "Gaudio Lab",
            sub: "Frontend Lead Developer | Jul 2022 ~ Sep 2025 (3y 3m)",
            items: [
              "Led web-based product development utilizing audio AI technology",
              "Developed media technologies with Web Audio API, AudioWorklet, Web Worker, etc.",
              "Designed and developed internal ETL tools for processing audio data and serving AI models",
              "Set frontend architecture direction and led team operations, including scheduling and division of work",
            ],
          },
          {
            heading: "TmaxTibero / TmaxBI",
            sub: "Researcher | Feb 2020 ~ Jun 2022 (2y 5m)",
            items: [
              "Led the renewal of the HyperData analytics UI, designed and implemented with React and TypeScript",
              "Designed dashboards and developed 20+ chart visualization components with React and TypeScript",
              "Created no-code statistical tools based on ipywidgets + Jupyter",
            ],
          },
          {
            heading: "carChap",
            sub: "Android Developer & Co-founder | Dec 2018 ~ May 2020 (1y 6m)",
            items: [
              "Planned and developed the integrated mobility app “CarChap” → 200,000 downloads and seed investment",
              "Solely implemented location-based calling, route navigation and real-time traffic features (Java/Kotlin)",
              "As a founding member, led the entire process of setting service goals, pivot strategy and lean MVP validation",
            ],
          },
        ],
      },
      {
        title: "TechStacks",
        groups: [
          {
            items: [
              "Frontend: TypeScript, React.js, Next.js, React Native, Flutter",
              "Audio/Media: Web Audio API, AudioWorklet, Wasm, Wavesurfer.js (contributor)",
              "Backend/Infra: Firebase, Supabase, Docker, ArgoCD, AWS",
              "Tooling & CI/CD: Git, GitHub Actions, pnpm Workspaces (Monorepo), Vercel, Storybook, Cursor, Claude Code",
            ],
          },
        ],
      },
      {
        title: "Projects",
        groups: [
          {
            heading:
              "Gaudio Studio | Web browser-based music separation service",
            items: [
              "Outcome: Successfully launched paid plans, KRW 300M (≈ USD 220K) revenue and 30,000 MAU in the first year",
              "Tech: TypeScript, Next.js, WebAudio API, FFmpeg Wasm",
              "Role: Designed frontend architecture, built the audio processing workflow, led the team",
            ],
          },
          {
            heading:
              "Music Placement | Web browser-based AI media editor service",
            items: [
              "Outcome: Won multiple B2B contracts, implemented a web-based media editor",
              "Tech: Wavesurfer.js customization and contributions, WebAudio + Wasm",
              "Role: Technical lead, implemented complex audio visualization and editing interfaces",
            ],
          },
          {
            heading:
              "Gaudio Sing | Karaoke operations tool for original recordings",
            items: [
              "Outcome: Tens of thousands of songs registered per month, stable service and maintenance",
              "Tech: TypeScript, Next.js, ABAC",
              "Role: Designed per-user permission control, implemented audio editing and operations management UI",
            ],
          },
          {
            heading: "HyperData | Business Intelligence Service",
            items: [
              "Outcome: Optimized a 3-step analysis flow → cut analysis time to 1/10",
              "Tech: React, TypeScript, ipywidgets, Jupyter",
              "Role: Developed a scenario-based recommendation engine, designed a no-code statistical analysis tool",
            ],
          },
          {
            heading: "CarChap | App-based integrated mobility service",
            items: [
              "Outcome: Built the MVP, attracted seed investment, 200,000 downloads",
              "Tech: Android (Kotlin), Firebase, API integration, location-based services",
              "Role: Sole developer, architecture design, external API integration",
            ],
          },
        ],
      },
      {
        title: "Side Projects",
        groups: [
          {
            heading: `[Handy Writer](${LINKS.handyWriter}) | Local-first desktop writing app`,
            items: [
              "About: Notes are plain Markdown that work with Obsidian and git, with wikilinks, a graph view and AI proofreading/drafting",
              "Tech: Electron, React, TypeScript, Tailwind, shadcn/ui",
            ],
          },
          {
            heading:
              "Handy Tracer | Golf swing analysis mobile app (solo · in progress)",
            items: [
              "About: Auto-clips swings from practice videos and draws the ball flight like a shot tracer, all on-device",
              "Tech: React Native, Expo, TypeScript, C++, OpenCV, Supabase",
            ],
          },
          {
            heading: `[ChulgangEO](${LINKS.chulgang25}) | Platform connecting organizations with on-site workshop providers`,
            items: ["Tech: Next.js, React, TypeScript, Tailwind, shadcn/ui"],
          },
        ],
      },
      {
        title: "Activity",
        groups: [
          {
            heading: "OpenSource",
            strong: true,
            items: [
              `[wavesurfer.js](${LINKS.wavesurfer}) | Bug fixes and contributions`,
              `[handy-snippets](${LINKS.snippets}) | Released custom snippets for internal use as a VS Code extension`,
            ],
          },
          {
            heading: "Publication",
            strong: true,
            items: [
              `[Frontend with React and Next.js](${LINKS.book}) (Korean) | Author, selected as a 2026 Sejong Book (academic)`,
              `[Research on Anomaly Detection using GAN and DNN models](${LINKS.thesis}) | Graduation thesis`,
            ],
          },
        ],
      },
      {
        title: "Award &\nCertificate",
        groups: [
          {
            heading: "Award",
            items: [
              "2023 | Gaudio Lab - Integrity Award at PIETTIC (reliable collaboration, high quality of work)",
              "2021 | Tmax Citation - Outstanding Employee Award, Woori Bank Ontact Competition - Excellence Award",
              "2019 | Youth Startup Awards, Gyeonggi-do University Student Convergence Startup Competition, Heukseok Campus Town Startup Contest, and 8 others",
              "2018 | Korean Institute of Communications and Information Sciences Fall Conference - Best Paper Award",
            ],
          },
          {
            heading: "Certificates",
            items: [
              "Engineer & Industrial Engineer Information Processing",
              "SQLD, ADsP",
            ],
          },
        ],
      },
      {
        title: "Education &\nMilitary Service",
        groups: [
          {
            heading: "Education",
            sub: "Chung-Ang University, School of Computer Science and Engineering | 2014.03 ~ 2020.02",
            items: [
              `Undergraduate researcher at the Ultra-Intelligent Computing and Communication Networks Lab ([UCLAB](${LINKS.uclab}))`,
            ],
          },
          {
            heading: "Military Service",
            sub: "Sergeant, honorably discharged | 2015.12 ~ 2017.09",
            items: [
              "Network operator, Ministry of National Defense network equipment management and security inspection",
            ],
          },
        ],
      },
    ],
  },
};
