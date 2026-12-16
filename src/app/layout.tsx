import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/layout/Providers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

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

export const metadata: Metadata = {
  title: {
    default: "Tu Punto Deportivo | Indumentaria Técnica de Alto Rendimiento",
    template: "%s | Tu Punto Deportivo",
  },
  description:
    "Tienda online de indumentaria deportiva técnica para running, training y outdoor. Materiales ultraligeros, stock en tiempo real y envíos rápidos.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="es"
      className={`dark ${inter.variable} ${barlowCondensed.variable}`}
    >
      <body className="min-h-screen bg-[#07080B] font-sans text-white antialiased selection:bg-[#C6FF00] selection:text-[#07080B]">
        <Providers>
          <Navbar />
          <main className="min-h-[calc(100svh-4rem)]">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
