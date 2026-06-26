import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["200", "300", "400", "500"],
});

export const metadata: Metadata = {
  title: "NOUNRICH — A Universe of Premium Tools",
  description:
    "A curated ecosystem of premium tools for the modern creator. Discover, compare, and elevate your workflow.",
  openGraph: {
    title: "NOUNRICH",
    description: "A universe of premium tools.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#050505] text-white">{children}</body>
    </html>
  );
}
