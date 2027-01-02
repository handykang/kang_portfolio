export const LINKS = {
  github: "https://github.com/handykang",
  linkedin:
    "https://www.linkedin.com/in/%EA%B2%BD%EC%84%9D-%EA%B0%95-5190751aa/",
  blog: "https://all-dev-kang.tistory.com/",
  blogDevCategory:
    "https://all-dev-kang.tistory.com/category/%EA%B0%9C%EB%B0%9C",
  book: "https://product.kyobobook.co.kr/detail/S000218081064",
  articles: "https://yozm.wishket.com/magazine/@rkdrudtjr159/",
} as const;

export const EMAIL = "handy.kang.dev@gmail.com";

export const resumeHref = (locale: "ko" | "en") =>
  `/resume/handykang-resume-${locale}.pdf`;
