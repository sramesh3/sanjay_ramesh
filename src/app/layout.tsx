import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import ChatWidget from "@/components/ChatWidget";

export const metadata: Metadata = {
  title: "Sanjay Ramesh | Applied AI and Software Engineer",
  description:
    "Georgia Tech M.S. Computer Science student building applied AI, iOS, and full-stack software systems.",
  icons: { icon: "/sr.svg" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <ChatWidget />
      </body>
    </html>
  );
}
