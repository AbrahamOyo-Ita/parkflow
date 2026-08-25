import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/lib/providers";
import { HardNav } from "@/components/hard-nav";

const plus = Plus_Jakarta_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-plus" });
const display = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-display" });

export const metadata: Metadata = { title: "ParkFlow Command", description: "Istanbul parking operations" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${plus.variable} ${display.variable} antialiased`} suppressHydrationWarning>
        <Providers>
          <HardNav />
          {children}
        </Providers>
      </body>
    </html>
  );
}
