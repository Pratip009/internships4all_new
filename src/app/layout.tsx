import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next";
import { SourceTracker } from "@/components/source-tracker";
import "./globals.css";
import { appUrl } from "@/lib/utils";

const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });


export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  title: { default: "Internships4all — Internships and externships in Hudson County, NJ", template: "%s · Internships4all" },
  description: "Find paid internships and healthcare externships in Jersey City and Hudson County from verified companies. Apply in minutes and track every application.",
  openGraph: { type: "website", siteName: "Internships4all", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
  applicationName: "Internships4all",
};

export const viewport: Viewport = { themeColor: "#1A47E5", width: "device-width", initialScale: 1 };

// Every page reads live data from MongoDB.
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className={body.variable}>
      <body className="min-h-screen">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-field focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
          Skip to content
        </a>
        {children}
        <SourceTracker />
        <Analytics />
        <Toaster position="bottom-right" toastOptions={{ classNames: { toast: "!rounded-panel !border-line !font-sans" } }} />
      </body>
    </html>
  );
}
