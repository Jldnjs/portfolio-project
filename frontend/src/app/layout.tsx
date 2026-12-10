import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { PROFILE } from "@/data/profile";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.jiwon-port.site"
  ),
  title: "Portfolio | Backend & AI Engineer",
  description: "FastAPI + PostgreSQL + Next.js 기반 개발자 포트폴리오",
  openGraph: {
    title: "Portfolio | Backend & AI Engineer",
    description: "FastAPI + PostgreSQL + Next.js 기반 개발자 포트폴리오",
    type: "website",
    locale: "ko_KR",
    images: [
      {
        url: "/images/hero-avatar.jpg",
        width: 1200,
        height: 630,
        alt: "Portfolio Preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Portfolio | Backend & AI Engineer",
    description: "FastAPI + PostgreSQL + Next.js 기반 개발자 포트폴리오",
    images: ["/images/hero-avatar.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="light">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${inter.variable} bg-surface text-on-surface font-body-base overflow-x-hidden selection:bg-secondary-container selection:text-on-secondary-container`}
      >
        <Navbar />

        {children}

        {/* Footer */}
        <footer className="bg-surface-container-lowest dark:bg-surface-container-lowest w-full rounded-t-[3rem] bg-surface-container-low dark:bg-surface-container-low mt-stack-lg">
          <div className="flex flex-col md:flex-row justify-between items-center py-stack-md px-margin-mobile max-w-container-max mx-auto">
            <div className="font-display-lg-mobile text-body-base text-primary mb-4 md:mb-0">
              {PROFILE.brandName}
            </div>
            <div className="flex gap-6 mb-4 md:mb-0">
              <a
                className="font-label-caps text-label-caps text-on-surface-variant hover:text-primary transition-colors"
                href={PROFILE.socials.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
              <a
                className="font-label-caps text-label-caps text-on-surface-variant hover:text-primary transition-colors"
                href={PROFILE.socials.blog}
                target="_blank"
                rel="noopener noreferrer"
              >
                Blog (Tistory)
              </a>
              <a
                className="font-label-caps text-label-caps text-on-surface-variant hover:text-primary transition-colors"
                href={`mailto:${PROFILE.socials.email}`}
              >
                Email
              </a>
            </div>
            <div className="font-label-caps text-label-caps text-secondary dark:text-secondary-fixed">
              © 2026 {PROFILE.brandName}. Built with FastAPI &amp; Next.js.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}