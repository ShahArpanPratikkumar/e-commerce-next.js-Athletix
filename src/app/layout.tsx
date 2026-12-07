import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthCartSyncProvider } from "@/components/providers/AuthCartSyncProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Athletix — Pro Sports Equipment & Gear Store",
  description:
    "Full-stack Next.js pro sports e-commerce store for Cricket, Football, Badminton, Tennis, Basketball, Fitness, Running, and Cycling gear.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthCartSyncProvider>{children}</AuthCartSyncProvider>
      </body>
    </html>
  );
}
