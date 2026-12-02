import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "AI Math Journey",
  description: "Learn from the beginning, grow without limits.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-sky-50/50 text-slate-900">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
