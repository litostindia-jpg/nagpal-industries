import { getRequestSiteOrigin, buildEntityMetadata } from "../../../lib/seoMetadata";

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;
  const origin = await getRequestSiteOrigin();
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

  try {
    const res = await fetch(`${apiBaseUrl}/categories?slug=${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const category = await res.json();
      const firstImg =
        (Array.isArray(category.images) && category.images[0]) || category.image || "/logo.png";
      return buildEntityMetadata({
        entity: category,
        fallbackTitle: category.title || `${category.name} | Nagpal Natraj`,
        fallbackDescription: `Explore ${category.name} machinery at Nagpal Natraj.`,
        fallbackImage: firstImg,
        path: `/categories/${encodeURIComponent(slug)}`,
        origin,
      });
    }
  } catch (err) {
    console.error("Category layout metadata fetch error:", err);
  }

  return buildEntityMetadata({
    entity: null,
    fallbackTitle: "Category | Nagpal Natraj",
    fallbackDescription: "Explore machinery categories at Nagpal Natraj.",
    path: `/categories/${encodeURIComponent(slug || "")}`,
    origin,
  });
}

export default function CategoryLayout({ children }) {
  return <>{children}</>;
}
