import { Outfit } from "next/font/google";
import "./globals.css";
import CanonicalUpdater from "../components/CanonicalUpdater";
import { cleanSchemaMarkup } from "../lib/categorySeo";
import {
  getRequestSiteOrigin,
  fetchSiteSettingsSafe,
  buildEntityMetadata,
} from "../lib/seoMetadata";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export async function generateMetadata() {
  const origin = await getRequestSiteOrigin();
  const settings = await fetchSiteSettingsSafe();
  const homeSeo = settings?.pages_seo?.home || {};

  const entity = {
    ...homeSeo,
    seo_title: homeSeo.seo_title || settings?.seo_meta_title,
    seo_description: homeSeo.seo_description || settings?.seo_meta_description,
    seo_keywords: homeSeo.seo_keywords || settings?.seo_focus_keywords,
  };

  const baseMeta = buildEntityMetadata({
    entity,
    fallbackTitle: "Nagpal Natraj Industries",
    fallbackDescription:
      "Precision Corrugation & Carton Box Packaging Machinery since 1952",
    fallbackKeywords: "corrugation, packaging, machinery, India",
    fallbackImage: settings?.site_logo || "/logo.png",
    path: "/",
    origin,
  });

  return {
    metadataBase: new URL(origin),
    ...baseMeta,
    icons: {
      icon: settings?.site_favicon || "/favicon.ico",
    },
    verification: {
      google:
        settings?.google_site_verification ||
        "r7nKpc_Q9Yx1hiB04pS5VXtRxJb6wNi9Xk1FAQF5X5Q",
    },
  };
}

export default async function RootLayout({ children }) {
  const settings = await fetchSiteSettingsSafe();
  const homeSchema = cleanSchemaMarkup(settings?.pages_seo?.home?.schema_markup);

  return (
    <html
      lang="en"
      className={`${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <CanonicalUpdater />
        {homeSchema && (
          <script
            id="home-schema-jsonld"
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: homeSchema }}
          />
        )}
        {children}
      </body>
    </html>
  );
}
