import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import { JsonLd, SiteFooter, SiteHeader } from "@/components";
import { ServiceWorkerRegister, ThirdPartyScripts } from "@/analytics";
import { buildOrganizationSchema, buildWebSiteSchema } from "@/seo";
import "@/styles/globals.css";

export const revalidate = 86400;

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  preload: true,
  fallback: ["Segoe UI", "sans-serif"],
  variable: "--font-jakarta"
});

export const metadata: Metadata = {
  metadataBase: new URL("https://5lettergirlnames.com"),
  title: {
    default: "5 Letter Girl Names",
    template: "%s | 5LetterGirlNames.com"
  },
  description:
    "Search, filter, and explore 5 letter girl names by origin, meaning, first letter, and more.",
  alternates: {
    canonical: "/"
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION,
    other: {
      "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ?? ""
    }
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon-192.svg", type: "image/svg+xml" },
      { url: "/icons/icon-512.svg", type: "image/svg+xml" }
    ],
    apple: [{ url: "/icons/icon-192.svg", type: "image/svg+xml" }]
  },
  openGraph: {
    type: "website",
    siteName: "5LetterGirlNames.com",
    title: "5 Letter Girl Names",
    description:
      "SEO-focused static directory for discovering 5 letter girl names.",
    images: [
      {
        url: "/images/hero-names.svg",
        width: 1200,
        height: 675,
        alt: "5 Letter Girl Names search and browse directory"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "5 Letter Girl Names",
    description:
      "Find the perfect 5 letter girl name with rich filters and organized data.",
    images: ["/images/hero-names.svg"]
  }
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  const websiteSchema = buildWebSiteSchema();
  const organizationSchema = buildOrganizationSchema();

  return (
    <html lang="en">
      <body className={jakarta.className}>
        <SiteHeader />
        <Suspense fallback={null}>{children}</Suspense>
        <SiteFooter />
        <JsonLd data={websiteSchema} />
        <JsonLd data={organizationSchema} />
        <ThirdPartyScripts />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
