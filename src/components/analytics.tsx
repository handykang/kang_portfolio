import Script from "next/script";

const GA_ID = "G-Z0NK0NNHPV";

/** 방문 통계. 첫 화면과 다투지 않게 페이지가 다 뜬 뒤에 받는다. */
export async function Analytics() {
  if (process.env.NODE_ENV !== "production") return null;
  // Vercel 통계 주소는 Vercel 배포에만 있다
  const VercelAnalytics = process.env.NEXT_PUBLIC_STATIC_EXPORT
    ? null
    : (await import("@vercel/analytics/next")).Analytics;

  return (
    <>
      <Script id="ga-init" strategy="lazyOnload">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${GA_ID}")`}
      </Script>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="lazyOnload"
      />
      {VercelAnalytics && <VercelAnalytics />}
    </>
  );
}
