import type { Metadata } from "next/types";
import { buttonVariants } from "@/components/ui/button-variants";
import { pretendard } from "./font";
import "./globals.css";

export const metadata: Metadata = { title: "404 | Handy Portfolio" };

export default function NotFound() {
  return (
    <html lang="ko" className={pretendard.variable}>
      <body className="flex min-h-svh flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-5xl font-bold tracking-tight tabular-nums">404</p>
        <h1 className="text-muted-foreground">페이지를 찾을 수 없습니다.</h1>
        <a href="/" className={`${buttonVariants()} mt-3`}>
          홈으로
        </a>
      </body>
    </html>
  );
}
