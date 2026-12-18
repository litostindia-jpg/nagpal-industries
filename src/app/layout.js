import { Outfit } from "next/font/google";
import Script from "next/script";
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
  const rawTagId = (settings?.pages_seo?.google_tag_id || "").trim();
  const googleTagId = /^[A-Za-z0-9_-]+$/.test(rawTagId) ? rawTagId : "";
  const isGtm = googleTagId.startsWith("GTM-");

  return (
    <html
      lang="en"
      className={`${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {googleTagId && isGtm && (
          <>
            <Script id="gtm-script" strategy="afterInteractive">
              {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${googleTagId}');`}
            </Script>
            <noscript>
              <iframe
                src={`https://www.googletagmanager.com/ns.html?id=${googleTagId}`}
                height="0"
                width="0"
                style={{ display: "none", visibility: "hidden" }}
              />
            </noscript>
          </>
        )}
        {googleTagId && !isGtm && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${googleTagId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${googleTagId}');`}
            </Script>
          </>
        )}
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
