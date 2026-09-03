import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import Navbar from "@/components/Navbar";
import ScrollToTop from "@/components/ScrollToTop";
import ChatWidget from "@/components/ChatWidget";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sanjay Ramesh | Applied AI and Software Engineer",
  description: "Georgia Tech M.S. Computer Science student building applied AI, iOS, and full-stack software systems.",
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-black antialiased text-white`}
      >
        {/* sticky navbar at top */}
        <Navbar />

        {/* add top padding equal to your nav height (e.g. 4rem) */}
        <main className="pt-16 relative">
          {children}
        </main>
        <ScrollToTop />
        <ChatWidget />
      </body>
    </html>
  );
}
