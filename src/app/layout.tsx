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

  return (
    <html
      lang="es"
      className={`dark ${inter.variable} ${barlowCondensed.variable}`}
      style={
        {
          "--brand-accent": storeConfig.tokens.accent,
          "--brand-accent-fg": storeConfig.tokens.accentFg,
          "--brand-accent-hover": storeConfig.tokens.accentHover,
        } as CSSProperties
      }
    >
      <body className="min-h-screen bg-[#080808] font-sans text-white antialiased selection:bg-white selection:text-[#080808]">
        <Providers>
          <Navbar storeConfig={storeConfig} />
          <main className="min-h-[calc(100svh-4rem)]">{children}</main>
          <Footer storeConfig={storeConfig} />
        </Providers>
      </body>
    </html>
  );
}
