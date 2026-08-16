import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ONAM STRANGERS VIBE 2026 | Meet Strangers & Celebrate Onam",
  description: "Book your entry for ONAM STRANGERS VIBE 2026. Meet strangers, play traditional games, enjoy authentic Onam Sadya, and make lifelong memories.",
  keywords: ["Onam 2026", "Onam Strangers Vibe", "Kerala Event Registration", "Onam Sadya", "Stranger Meetup Kerala"],
  openGraph: {
    title: "ONAM STRANGERS VIBE 2026",
    description: "Meet strangers. Make memories. Celebrate Onam together.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased bg-[#fafaf9] text-[#09090b]">
        {children}
      </body>
    </html>
  );
}
