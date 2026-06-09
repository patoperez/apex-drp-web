import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

/* ────────────────────────────────────────────────────────────
   Fonts — loaded via next/font for zero-CLS, self-hosted woff2
   CSS variables are consumed by the @theme block in globals.css
   ──────────────────────────────────────────────────────────── */

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Signal in the Noise — Supply Chain Analytics Case Study",
  description:
    "Turning messy distribution data into decisions you can defend. A case study in Excel + Power Query analytics for supply chain DRP.",
  openGraph: {
    title: "Signal in the Noise — Supply Chain Analytics",
    description:
      "Turning messy distribution data into decisions you can defend.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
