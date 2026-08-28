import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/lib/providers";
import { HardNav } from "@/components/hard-nav";

export const metadata: Metadata = { title: "ParkFlow Command", description: "Istanbul parking operations" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <Providers>
          <HardNav />
          {children}
        </Providers>
      </body>
    </html>
  );
}
