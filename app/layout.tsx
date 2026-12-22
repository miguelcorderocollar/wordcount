import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { SITE_NAME, siteOrigin, TAGLINE } from "@/lib/site";
import { Pwa } from "@/components/Pwa";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  axes: ["opsz", "wdth"],
  variable: "--font-bricolage",
});

const description = "A short, free vocabulary test for learners and native speakers. Get your number, a likely range and your level. No sign-up.";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: { default: `${SITE_NAME}: ${TAGLINE.toLowerCase().replace("english", "English")}`, template: `%s | ${SITE_NAME}` },
  description,
  applicationName: SITE_NAME,
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "default" },
  openGraph: { type: "website", siteName: SITE_NAME, title: TAGLINE, description, url: "/" },
  twitter: { card: "summary_large_image", title: TAGLINE, description },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#18181b" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={bricolage.variable}>
      <body>
        {children}
        <Pwa />
      </body>
    </html>
  );
}
