import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { Toaster } from "@/components/ui/Toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AfterhoursID",
  description: "Exclusive nightlife and premium experiences directory.",
  icons: {
    icon: "/favicon-afterhoursid.png",
    apple: "/favicon-afterhoursid.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-light-bg text-dark-text`}
      >
        <AuthProvider>
          <Toaster />
          <Navbar />
          <main className="flex-1 w-full min-h-screen pt-16 pb-16 md:pb-0">
            {children}
          </main>
          <MobileTabBar />
        </AuthProvider>
      </body>
    </html>
  );
}
