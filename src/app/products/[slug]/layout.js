import { cleanSchemaMarkup } from "../../../lib/categorySeo";
import { getRequestSiteOrigin, buildEntityMetadata } from "../../../lib/seoMetadata";

async function fetchProductBySlug(slug) {
  if (!slug) return null;
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
  try {
    const res = await fetch(`${apiBaseUrl}/products?slug=${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.error("Metadata fetch error:", e);
  }
  return null;
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;
  const origin = await getRequestSiteOrigin();
  const product = await fetchProductBySlug(slug);

  if (product) {
    const firstImg =
      (Array.isArray(product.images) && product.images[0]) || "/logo.png";
    const path = product.category?.slug
      ? `/${encodeURIComponent(product.category.slug)}/${encodeURIComponent(product.slug)}`
      : `/products/${encodeURIComponent(slug)}`;

    return buildEntityMetadata({
      entity: product,
      fallbackTitle: `${product.title} - Nagpal Natraj`,
      fallbackDescription:
        product.short_description || `Check out the ${product.title} at Nagpal Natraj.`,
      fallbackImage: firstImg,
      path,
      origin,
    });
  }

  return buildEntityMetadata({
    entity: null,
    fallbackTitle: "Product | Nagpal Natraj",
    fallbackDescription: "Industrial corrugation machinery by Nagpal Natraj.",
    path: `/products/${encodeURIComponent(slug || "")}`,
    origin,
  });
}

export default async function ProductLayout({ children, params }) {
  const resolvedParams = await params;
  const product = await fetchProductBySlug(resolvedParams?.slug);
  const schemaJson = cleanSchemaMarkup(product?.schema_markup);

  return (
    <>
      {schemaJson && (
        <script
          id="product-schema-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaJson }}
        />
      )}
      {children}
    </>
  );
}
