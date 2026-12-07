import type { Metadata } from "next";
import { Google_Sans, Google_Sans_Code, Noto_Sans_SC } from "next/font/google";
import {
  DEFAULT_BASE_PATH,
  resolveSiteUrl,
} from "../../../../packages/shared/site";
import { SiteUiProvider } from "../components/site-ui-provider";
import "./globals.css";

const googleSans = Google_Sans({
  subsets: ["latin"],
  variable: "--font-google-sans",
  display: "swap",
  adjustFontFallback: false,
});

const notoSansSc = Noto_Sans_SC({
  subsets: ["latin"],
  variable: "--font-noto-sans-sc",
  display: "swap",
  preload: false,
});

const googleSansCode = Google_Sans_Code({
  subsets: ["latin"],
  variable: "--font-google-sans-code",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

const basePath = process.env.BASE_PATH ?? DEFAULT_BASE_PATH;
const origin = resolveSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(origin + "/"),
  title: {
    default: "AI Engineering Radar · 国内技术文章索引",
    template: "%s · AI Engineering Radar",
  },
  description: "按公司与时间浏览国内官方技术团队的文章，在统一阅读页学习并随时查看原文。",
  icons: {
    icon: [
      { url: `${basePath}/favicon.ico`, sizes: "16x16 32x32 48x48" },
      { url: `${basePath}/favicon.svg`, type: "image/svg+xml", sizes: "any" },
    ],
    apple: [
      {
        url: `${basePath}/apple-touch-icon.png`,
        type: "image/png",
        sizes: "180x180",
      },
    ],
  },
  alternates: {
    types: {
      "application/rss+xml": origin + "/feed.xml",
      "application/atom+xml": origin + "/feed.atom",
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="zh-CN"
      className={`${googleSans.variable} ${notoSansSc.variable} ${googleSansCode.variable}`}
    >
      <body>
        <SiteUiProvider>
          <a className="skip-link" href="#main">
            跳转到主要内容
          </a>
          {children}
        </SiteUiProvider>
      </body>
    </html>
  );
}
