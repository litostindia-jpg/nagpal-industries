import ProductsCatalogClient from "../../../components/ProductsCatalogClient";
import { cleanSchemaMarkup } from "../../../lib/categorySeo";

export default async function CategoryDetailPage({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

  let schemaJson = "";
  try {
    const res = await fetch(`${apiBaseUrl}/categories?slug=${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const category = await res.json();
      schemaJson = cleanSchemaMarkup(category?.schema_markup);
    }
  } catch (err) {
    console.error("Category schema fetch error:", err);
  }

  return (
    <>
      {schemaJson && (
        <script
          id="category-schema-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaJson }}
        />
      )}
      <ProductsCatalogClient initialCategorySlug={slug} />
    </>
  );
}
