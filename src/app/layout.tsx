import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Banterswap - Barter Exchange Platform",
  description: "Trade anything, anywhere. The modern barter exchange platform for listing items, auctions, jobs, and more.",
  keywords: ["Banterswap", "barter", "exchange", "trade", "marketplace", "auction", "jobs"],
  authors: [{ name: "Banterswap Team" }],
  icons: {
    icon: "/logo.png",
  },
  openGraph: {
    title: "Banterswap - Barter Exchange Platform",
    description: "Trade anything, anywhere. The modern barter exchange platform.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Banterswap - Barter Exchange Platform",
    description: "Trade anything, anywhere. The modern barter exchange platform.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
