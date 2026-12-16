import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/layout/Providers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getStoreConfig } from "@/modules/settings/service";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const storeConfig = await getStoreConfig();
  return {
    title: {
      default: `${storeConfig.storeName} | ${storeConfig.tagline}`,
      template: `%s | ${storeConfig.storeName}`,
    },
    description: storeConfig.footerDescription,
  };
}

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const storeConfig = await getStoreConfig();
  const htmlTheme = storeConfig.themeMode === "claro" ? "light" : "dark";
  const { tokens } = storeConfig;

  return (
    <html
      lang="es"
      data-theme={htmlTheme}
      className={`${htmlTheme} ${inter.variable} ${barlowCondensed.variable}`}
      style={
        {
          colorScheme: htmlTheme,
          "--tpd-bg": tokens.bg,
          "--tpd-surface": tokens.surface,
          "--tpd-tile": tokens.tile,
          "--tpd-input": tokens.input,
          "--tpd-header-bg": tokens.headerBg,
          "--tpd-text": tokens.text,
          "--tpd-text-muted": tokens.textMuted,
          "--tpd-text-subtle": tokens.textSubtle,
          "--tpd-border": tokens.border,
          "--tpd-border-strong": tokens.borderStrong,
          "--brand-accent": tokens.accent,
          "--brand-accent-fg": tokens.accentFg,
          "--brand-accent-hover": tokens.accentHover,
          "--brand-secondary": tokens.secondary,
          "--brand-secondary-fg": tokens.secondaryFg,
          "--brand-secondary-text": tokens.secondaryText,
          "--tpd-topbar-bg": tokens.topBarBg,
          "--tpd-topbar-fg": tokens.topBarFg,
          "--tpd-topbar-muted": tokens.topBarMuted,
        } as CSSProperties
      }
    >
      <body className="min-h-screen bg-[var(--tpd-bg)] font-sans text-[var(--tpd-text)] antialiased selection:bg-[var(--brand-accent)] selection:text-[var(--brand-accent-fg)]">
        <Providers>
          <Navbar storeConfig={storeConfig} />
          <main className="min-h-[calc(100svh-4rem)]">{children}</main>
          <Footer storeConfig={storeConfig} />
        </Providers>
      </body>
    </html>
  );
}
