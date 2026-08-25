import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/lib/providers";

const plus = Plus_Jakarta_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-plus" });

export const metadata: Metadata = {
  title: "ParkFlow — Istanbul Smart Parking",
  description: "Reserve parking in Istanbul before you arrive. ParkFlow POC for drivers and operators.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${plus.variable} antialiased`} suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
