import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { Shell } from "@/components/Shell";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", weight: ["400", "500", "600"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Aurum Desk — Gold & Forex Intelligence",
  description: "Live XAU/USD price, forex session status, news and an economic calendar in one dashboard.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en" className={`${archivo.variable} ${plexMono.variable} h-full antialiased`}><body className="min-h-full font-sans"><Shell>{children}</Shell></body></html>;
}
