import type { Metadata } from "next";
import { Manrope, JetBrains_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { JsonLd } from "../components/JsonLd";
import { SiteAnalytics } from "../components/SiteAnalytics";
import { contactEmail } from "../lib/content";
import { createSitewideStructuredData } from "../lib/structured-data";

export const metadata: Metadata = {
  title: {
    default: "AI & Workflow Help for NWI & Chicagoland Firms | Parkside",
    template: "%s | Parkside Advisory Group",
  },
  description:
    "Most work isn't lost. It stalls. Parkside finds where estimates, follow-ups and handoffs stall for 5–75 person firms in Northwest Indiana and Chicagoland.",
  metadataBase: new URL("https://parksideag.com"),
  alternates: {
    canonical: "https://parksideag.com/",
  },
  openGraph: {
    title: "AI & Workflow Help for NWI & Chicagoland Firms | Parkside",
    description:
      "Most work isn't lost. It stalls. Parkside finds where estimates, follow-ups and handoffs stall for 5–75 person firms in Northwest Indiana and Chicagoland.",
    url: "https://parksideag.com",
    siteName: "Parkside Advisory Group",
    locale: "en_US",
    type: "website",
  },
  icons: {
    icon: "/brand/icons/favicon.svg",
    apple: "/brand/icons/apple-touch-icon.png",
  },
};

const structuredData = createSitewideStructuredData(contactEmail);

const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: "400",
  variable: "--font-newsreader",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-inter-tight",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  preload: false,
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${serif.variable} ${sans.variable} ${mono.variable}`}
    >
      <body>
        <JsonLd data={structuredData} />
        <Header />
        <div id="main-content" tabIndex={-1}>
          {children}
        </div>
        <Footer />
        <SiteAnalytics />
      </body>
    </html>
  );
}
