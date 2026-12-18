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
    console.error("Category-product metadata fetch error:", e);
  }
  return null;
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const catSlug = resolvedParams?.slug;
  const productSlug = resolvedParams?.productSlug;
  const origin = await getRequestSiteOrigin();
  const product = await fetchProductBySlug(productSlug);

  if (product) {
    const firstImg =
      (Array.isArray(product.images) && product.images[0]) || "/logo.png";
    const resolvedCatSlug = product.category?.slug || catSlug;
    return buildEntityMetadata({
      entity: product,
      fallbackTitle: `${product.title} - Nagpal Natraj`,
      fallbackDescription:
        product.short_description || `Check out the ${product.title} at Nagpal Natraj.`,
      fallbackImage: firstImg,
      path: `/${encodeURIComponent(resolvedCatSlug)}/${encodeURIComponent(product.slug)}`,
      origin,
    });
  }

  return buildEntityMetadata({
    entity: null,
    fallbackTitle: "Product | Nagpal Natraj",
    fallbackDescription: "Industrial corrugation machinery by Nagpal Natraj.",
    path: `/${encodeURIComponent(catSlug || "")}/${encodeURIComponent(productSlug || "")}`,
    origin,
  });
}

export default async function CategoryProductLayout({ children, params }) {
  const resolvedParams = await params;
  const product = await fetchProductBySlug(resolvedParams?.productSlug);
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
