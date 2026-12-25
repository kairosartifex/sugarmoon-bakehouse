import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Inter } from "next/font/google";
import { TransitionShell } from "@/components/TransitionShell";
import "./globals.css";

const bebasNeue = Bebas_Neue({
  variable: "--font-bebas-neue",
  subsets: ["latin"],
  weight: "400",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Sugarmoon Bakehouse | Small-Batch Handcrafted Cookies",
  description:
    "Artisan small-batch cookies baked fresh daily at Sugarmoon Bakehouse. Shop Biscoff, Red Velvet, Double Chocolate, and Brown Butter Chunk cookies.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bebasNeue.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <TransitionShell>{children}</TransitionShell>
      </body>
    </html>
  );
}
