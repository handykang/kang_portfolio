import localFont from "next/font/local";

// scripts/build-font.mjs 가 dev·build 전에 만든다
export const pretendard = localFont({
  src: "./fonts/pretendard-subset.woff2",
  variable: "--font-pretendard",
  weight: "400 700",
  display: "swap",
});
