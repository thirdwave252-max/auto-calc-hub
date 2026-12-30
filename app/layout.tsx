import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "2027 스마트 자동차 세금·유류비·할부 통합 계산기 포털",
  description:
    "자동차세 연납 할인 계산, 취등록세·공채 할인, 주행거리별 유류비·연비, 신차·중고차 할부 월 납입금을 무료로 정확하게 계산하세요.",
  verification: {
    google: "kqizGmbZVbHGHwNmWOQdESBWc-haov1avh0w_DsIu38",
    other: {
      "naver-site-verification":
        "274eea79771631f671fbb69b855f22eee125ca27",
    },
  },
  other: {
    "google-adsense-account": "ca-pub-8058714617281438",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-slate-50 text-slate-800 antialiased">
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8058714617281438"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
        <Navbar />
        {children}
        <footer className="border-t border-slate-200 px-5 py-8 text-center text-sm text-slate-500">
          <p>© 2027 스마트 자동차 세금·유류비·할부 통합 계산기 포털. All rights reserved.</p>
        </footer>
      </body>
    </html>
  );
}
