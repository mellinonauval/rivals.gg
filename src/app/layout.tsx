import type { Metadata } from "next";
import { Rajdhani, Inter, Orbitron } from "next/font/google";
import { Header } from "@/components/layout/Header";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const rajdhani = Rajdhani({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-rajdhani"
});
const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron"
});

export const metadata: Metadata = {
  title: "RIVALS.GG | The Finals Esports Analytics",
  description: "Premium esports analytics command center for The Finals.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${rajdhani.variable} ${orbitron.variable} dark`}>
      <body className="font-rajdhani bg-deep-black text-white antialiased min-h-screen flex flex-col overflow-x-hidden selection:bg-neon-yellow selection:text-black">
        <div className="fixed inset-0 pointer-events-none z-0">
          {/* Atmospheric vignette with subtle orange tint at edge */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-deep-black/50 to-deep-black/90" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_rgba(255,106,0,0.04)_0%,_transparent_70%)]" />
        </div>

        {/* Navigation Wrapper */}
        <div className="relative z-50">
          <Header />
        </div>

        {/* Main Content Area */}
        <main className="relative z-10 flex-grow flex flex-col">
          {children}
        </main>

        {/* Static scanline overlay for broadcast feel — no animation to avoid constant repaints */}
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden mix-blend-overlay opacity-[0.06]">
          <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px]" />
        </div>
      </body>
    </html>
  );
}
