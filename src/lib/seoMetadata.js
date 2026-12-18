import { headers } from "next/headers";

export async function getRequestSiteOrigin() {
  try {
    const headersList = await headers();
    const host = headersList.get("x-forwarded-host") || headersList.get("host");
    if (host) {
      const proto =
        headersList.get("x-forwarded-proto") ||
        (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
      return `${proto}://${host}`;
    }
  } catch {
    // Fallback when called outside a request context
  }

  return (process.env.NEXT_PUBLIC_SITE_URL || "https://www.nagpalnatraj.com").replace(/\/+$/, "");
}

export function parseRobots(metaRobots) {
  const raw = (metaRobots || "index, follow").toLowerCase();
  return {
    index: !raw.includes("noindex"),
    follow: !raw.includes("nofollow"),
  };
}

export function buildEntityMetadata({
  entity,
  fallbackTitle,
  fallbackDescription,
  fallbackKeywords = "",
  fallbackImage = "/logo.png",
  path = "/",
  origin,
  type = "website",
}) {
  const title = entity?.seo_title || fallbackTitle;
  const description = entity?.seo_description || fallbackDescription;
  const keywords = entity?.seo_keywords || fallbackKeywords;
  const canonical = entity?.canonical_url?.trim() || `${origin}${path}`;

  const ogTitle = entity?.og_title || title;
  const ogDescription = entity?.og_description || description;
  const ogImage = entity?.og_image || fallbackImage;

  const twitterTitle = entity?.twitter_title || ogTitle;
  const twitterDescription = entity?.twitter_description || ogDescription;

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical,
    },
    robots: parseRobots(entity?.meta_robots),
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      siteName: "Nagpal Natraj",
      type,
      images: ogImage
        ? [
            {
              url: ogImage,
              width: 1200,
              height: 630,
              alt: ogTitle,
            },
          ]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title: twitterTitle,
      description: twitterDescription,
      images: ogImage ? [ogImage] : [],
    },
  };
}

export async function fetchSiteSettingsSafe() {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
  try {
    const res = await fetch(`${apiBaseUrl}/site-settings`, { cache: "no-store" });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn("Could not fetch site settings for SEO:", err);
  }
  return null;
}

export async function getStaticPageSeoBundle(pageKey, defaults) {
  const origin = await getRequestSiteOrigin();
  const settings = await fetchSiteSettingsSafe();
  const pageSeo = settings?.pages_seo?.[pageKey] || null;
  const fallbackImage = settings?.site_logo || "/logo.png";

  return {
    origin,
    settings,
    pageSeo,
    metadata: buildEntityMetadata({
      entity: pageSeo,
      fallbackTitle: defaults.title,
      fallbackDescription: defaults.description,
      fallbackKeywords: defaults.keywords || "",
      fallbackImage,
      path: defaults.path,
      origin,
    }),
  };
}
