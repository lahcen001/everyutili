import type { Metadata, Viewport } from "next";
import { AppRuntime } from "@/components/pwa/AppRuntime";
import { BottomNav } from "@/components/pwa/BottomNav";
import { InstallBanner } from "@/components/pwa/InstallBanner";
import { UpdateBar } from "@/components/pwa/UpdateBar";
import { ReminderNotifier } from "@/components/ReminderNotifier";
import { HistoryCleanup } from "@/components/HistoryCleanup";
import type { ReactNode, CSSProperties } from "react";
import { notFound } from "next/navigation";
import Script from "next/script";
import {
  Geist,
  Geist_Mono,
  Noto_Sans,
  Noto_Sans_Arabic,
  Noto_Sans_JP,
  Noto_Sans_Devanagari,
  Noto_Sans_SC,
} from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import "../globals.css";

import { routing, isRtlLocale, type Locale } from "@/i18n/routing";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { AmbientBackground } from "@/components/ui/AmbientBackground";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/**
 * Script-specific web fonts for locales Geist doesn't cover, each scoped to
 * only the Unicode subset it needs to keep bundle size down. Selected at
 * render time by locale (see `SCRIPT_FONT_VARIABLES` below) instead of
 * relying on system fonts, which render inconsistently — or as tofu — across
 * OSes that lack the matching font preinstalled.
 */
const notoSansCyrillic = Noto_Sans({
  variable: "--font-noto-cyrillic",
  subsets: ["cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600", "700"],
});

const notoSansArabic = Noto_Sans_Arabic({
  variable: "--font-noto-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
});

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-jp",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
});

const notoSansSC = Noto_Sans_SC({
  variable: "--font-noto-sc",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const SCRIPT_FONTS = [notoSansCyrillic, notoSansArabic, notoSansJP, notoSansDevanagari, notoSansSC];

/** Which script-font CSS variable `--font-sans` should resolve to per locale. */
const SCRIPT_FONT_VARIABLES: Partial<Record<Locale, string>> = {
  ru: "--font-noto-cyrillic",
  ar: "--font-noto-arabic",
  ja: "--font-noto-jp",
  hi: "--font-noto-devanagari",
  "zh-CN": "--font-noto-sc",
};

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://everyutili.com";
const GA_MEASUREMENT_ID = "G-K0JYTRXWWX";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0d13" },
  ],
  width: "device-width",
  initialScale: 1,
  // lets the app use the whole screen on phones with notches; the page adds safe-area padding itself
  viewportFit: "cover",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};

  const t = await getTranslations({ locale, namespace: "site" });

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t("metaTitleDefault"),
      template: t("metaTitleTemplate"),
    },
    description: t("metaDescription"),
    applicationName: "EveryUtili",
    icons: { apple: "/icons/apple-touch-icon.png" },
    appleWebApp: { capable: true, title: "EveryUtili", statusBarStyle: "default" },
    keywords: ["online tools", "file converter", "pdf tools", "developer tools", "calculators"],
    openGraph: {
      type: "website",
      siteName: "EveryUtili",
      url: `${SITE_URL}/${locale}`,
      locale,
    },
    twitter: {
      card: "summary_large_image",
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Enables static rendering for this locale.
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "site" });
  const dir = isRtlLocale(locale) ? "rtl" : "ltr";
  const scriptFontVariable = SCRIPT_FONT_VARIABLES[locale as Locale];

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "EveryUtili",
    url: SITE_URL,
    description: t("organizationDescription"),
  };

  return (
    <html
      lang={locale}
      dir={dir}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${SCRIPT_FONTS.map((f) => f.variable).join(" ")} h-full antialiased`}
      style={scriptFontVariable ? ({ "--font-sans-active": `var(${scriptFontVariable})` } as CSSProperties) : undefined}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        {/*
          Google Analytics (GA4). Loaded via next/script's afterInteractive
          strategy so it never blocks first paint/LCP. Configured with
          anonymize_ip + both Google-signals flags off — still records
          pageviews/visits, but doesn't store full IPs or feed Google's ad
          network, keeping this as close as possible to the site's
          privacy-first positioning (see app/[locale]/privacy/page.tsx,
          which discloses this).
        */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}', {
              anonymize_ip: true,
              allow_google_signals: false,
              allow_ad_personalization_signals: false
            });
          `}
        </Script>
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <AmbientBackground />
        <HistoryCleanup />
        <NextIntlClientProvider>
          <ThemeProvider>
            <ReminderNotifier />
            <AppRuntime />
            <UpdateBar />
            <InstallBanner />
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
            <BottomNav />
          </ThemeProvider>
        </NextIntlClientProvider>
        {/*
          Buy Me a Coffee floating button (bottom-right). The widget only builds itself on
          DOMContentLoaded/load, which has already fired when next/script injects it, so we
          re-dispatch those events once it loads.
        */}
        <Script
          id="bmc-widget"
          src="https://cdnjs.buymeacoffee.com/1.0.0/button.prod.min.js"
          strategy="afterInteractive"
          data-name="bmc-button"
          data-slug="everyutili"
          data-color="#BD5FFF"
          data-emoji=""
          data-font="Cookie"
          data-text="Buy me a coffee"
          data-outline-color="#000000"
          data-font-color="#ffffff"
          data-coffee-color="#FFDD00"
          onLoad={() => {
            window.dispatchEvent(new Event("DOMContentLoaded"));
          }}
        />
      </body>
    </html>
  );
}

export type { Locale };
