import { cleanSchemaMarkup } from "../../../lib/categorySeo";
import { getRequestSiteOrigin, buildEntityMetadata } from "../../../lib/seoMetadata";

async function fetchBlogBySlug(slug) {
  if (!slug) return null;
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
  try {
    const res = await fetch(`${apiBaseUrl}/blogs?slug=${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      return Array.isArray(data) ? data[0] || null : data;
    }
  } catch (e) {
    console.error("Blog metadata fetch error:", e);
  }
  return null;
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;
  const origin = await getRequestSiteOrigin();
  const blog = await fetchBlogBySlug(slug);
  const apiHost = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api").replace(/\/api$/, "");

  if (blog) {
    const blogImg = blog.image
      ? blog.image.startsWith("http")
        ? blog.image
        : `${apiHost}${blog.image}`
      : "/logo.png";

    return buildEntityMetadata({
      entity: blog,
      fallbackTitle: `${blog.title} - Nagpal Natraj`,
      fallbackDescription: `Read ${blog.title} on Nagpal Natraj Industries.`,
      fallbackImage: blogImg,
      path: `/blogs/${encodeURIComponent(slug)}`,
      origin,
      type: "article",
    });
  }

  return buildEntityMetadata({
    entity: null,
    fallbackTitle: "Blog | Nagpal Natraj",
    fallbackDescription: "Industry insights from Nagpal Natraj Industries.",
    path: `/blogs/${encodeURIComponent(slug || "")}`,
    origin,
    type: "article",
  });
}

export default async function BlogLayout({ children, params }) {
  const resolvedParams = await params;
  const blog = await fetchBlogBySlug(resolvedParams?.slug);
  const schemaJson = cleanSchemaMarkup(blog?.schema_markup);

  return (
    <>
      {schemaJson && (
        <script
          id="blog-schema-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaJson }}
        />
      )}
      {children}
    </>
  );
}
