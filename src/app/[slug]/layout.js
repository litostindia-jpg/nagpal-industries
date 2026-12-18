import { getRequestSiteOrigin, buildEntityMetadata } from "../../lib/seoMetadata";
import { fetchRootSlugEntity } from "../../lib/rootEntity";

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;
  const origin = await getRequestSiteOrigin();
  const path = `/${encodeURIComponent(slug || "")}`;

  try {
    const { type, data } = await fetchRootSlugEntity(slug);

    if (type === "category" && data) {
      const firstImg =
        (Array.isArray(data.images) && data.images[0]) || data.image || "/logo.png";
      return buildEntityMetadata({
        entity: data,
        fallbackTitle: data.title || `${data.name} | Nagpal Natraj`,
        fallbackDescription: `Explore ${data.name} machinery at Nagpal Natraj.`,
        fallbackImage: firstImg,
        path,
        origin,
      });
    }

    if (type === "product" && data) {
      const firstImg =
        (Array.isArray(data.images) && data.images[0]) || "/logo.png";
      return buildEntityMetadata({
        entity: data,
        fallbackTitle: `${data.title} - Nagpal Natraj`,
        fallbackDescription:
          data.short_description || `Check out the ${data.title} at Nagpal Natraj.`,
        fallbackImage: firstImg,
        path: `/${encodeURIComponent(data.slug || slug)}`,
        origin,
      });
    }
  } catch (err) {
    console.error("Root slug metadata fetch error:", err);
  }

  return buildEntityMetadata({
    entity: null,
    fallbackTitle: "Nagpal Natraj",
    fallbackDescription: "Industrial corrugation machinery by Nagpal Natraj.",
    path,
    origin,
  });
}

export default function RootSlugLayout({ children }) {
  return <>{children}</>;
}
