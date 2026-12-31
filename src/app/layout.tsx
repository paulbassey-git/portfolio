import type { Metadata } from "next";
import { Geist, Geist_Mono, Nothing_You_Could_Do } from "next/font/google";
import localFont from "next/font/local";
import { InlineScript } from "@/components/inline-script";
import { Loader } from "@/components/loader";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Handwritten face for the "Scroll down" under the slider.
const script = Nothing_You_Could_Do({
  variable: "--font-handwriting",
  subsets: ["latin"],
  weight: "400",
});

const geistSerif = localFont({
  src: "./fonts/GeistSerifVF.woff2",
  variable: "--font-geist-serif",
  weight: "100 900",
  display: "swap",
});

const title = "Paul Bassey — Brand and product designer";
const description =
  "Brand and product designer in Lagos. Senior designer at MadeKnowhere, helping fintech and consumer teams go from idea to launch.";

export const metadata: Metadata = {
  // Share images need an absolute address: Vercel's production domain when
  // deployed, localhost otherwise.
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000",
  ),
  title,
  description,
  openGraph: { title, description, type: "website", siteName: "Paul Bassey" },
  twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // The theme script adds `dark` here before React starts.
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${geistSerif.variable} ${script.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink">
        <InlineScript html={themeScript} />
        <Loader />
        {children}
      </body>
    </html>
  );
}
