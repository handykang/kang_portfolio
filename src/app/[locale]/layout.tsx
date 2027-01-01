import { notFound } from "next/navigation";
import type { Metadata } from "next/types";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ThemeProvider } from "next-themes";
import { Analytics } from "@/components/analytics";
import { buttonVariants } from "@/components/ui/button-variants";
import { localePath, routing } from "@/i18n/routing";
import { ThemeToggle } from "@/shared/motion/effects";
import { AppSidebar } from "@/shared/ui/app-sidebar";
import { BottomDock } from "@/shared/ui/bottom-dock";
import { LocaleSwitcher } from "@/shared/ui/locale-switcher";
import { ScrollProgress } from "@/shared/ui/scroll-progress";
import { pretendard } from "../font";
import "../globals.css";

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://portfolio.handykang.com";
  const t = await getTranslations("seo");

  return {
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical: localePath(locale as (typeof routing.locales)[number]),
    },
    title: t("title"),
    description: t("description"),
    openGraph: {
      title: t("title"),
      description: t("description"),
      images: [
        {
          url: "/images/intro/character_op.png",
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  // Ensure that the incoming `locale` is valid
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Enable static rendering
  setRequestLocale(locale);

  return (
    <html
      lang={locale}
      className={pretendard.variable}
      suppressHydrationWarning
    >
      <head>
        <meta
          name="google-site-verification"
          content="3ciz45mUdwUVv18j3RKj0Zkl-Hu22fKCe82h8qzLVCA"
        />
        <meta
          name="naver-site-verification"
          content="caf276500aef5508a9380ca9dad2f487f9a13c54"
        />
        {/* 네이버 서치어드바이저: portfolio.handykang.com 소유 확인 */}
        <meta
          name="naver-site-verification"
          content="191475d8cfb5059c76fbb480771bae5199bd2e97"
        />
      </head>
      <body>
        <ThemeProvider
          storageKey="handy-portfolio-theme"
          attribute="class"
          // 저장된 값이 깨져 있어도 이 둘만 클래스로 쓴다
          value={{ light: "light", dark: "dark" }}
          defaultTheme="system"
          disableTransitionOnChange
        >
          <div className="flex min-h-svh">
            <AppSidebar />
            <main className="relative w-full min-w-0">
              <ScrollProgress />
              <div className="fixed top-2 right-2 z-50 flex gap-2">
                <ThemeToggle
                  variant="circle"
                  start="top-right"
                  iconClassName="size-4"
                  className={buttonVariants({
                    variant: "outline",
                    size: "icon-sm",
                  })}
                />
                <LocaleSwitcher />
              </div>
              {children}
              <BottomDock />
            </main>
          </div>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
