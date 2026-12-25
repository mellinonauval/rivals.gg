import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Stinger } from "@/components/motion/Stinger";
import { Motion } from "@/components/motion/Motion";
import { Preloader } from "@/components/motion/Preloader";
import { INTRO_SCRIPT } from "@/components/motion/intro";
import "./globals.css";

const display = localFont({
  src: "./fonts/Anybody.woff2",
  variable: "--font-display",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "50% 150%" }],
});
const body = localFont({
  src: "./fonts/FamiljenGrotesk.woff2",
  variable: "--font-body",
  weight: "400 700",
});

export const metadata: Metadata = {
  title: { default: "rivals.gg: THE FINALS and VALORANT", template: "%s | rivals.gg" },
  description:
    "Ranks for THE FINALS, plus agents, weapon damage and map callouts for VALORANT.",
};

export const viewport: Viewport = { themeColor: "#E5142D" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} /></head>
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only z-[100] bg-cash p-3 text-ink focus:not-sr-only focus:fixed">
          Skip to content
        </a>
        <Header valorantBoard={!!process.env.RIOT_API_KEY} />
        <main id="main" className="flex-1 overflow-x-clip"><Motion>{children}</Motion></main>
        <Footer />
        <SmoothScroll />
        <Stinger />
        <Preloader />
      </body>
    </html>
  );
}
