import { notFound } from "next/navigation";
import ProductsCatalogClient from "../../components/ProductsCatalogClient";
import { cleanSchemaMarkup } from "../../lib/categorySeo";

export default async function RootCategoryPage({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

  let category = null;
  try {
    const res = await fetch(`${apiBaseUrl}/categories?slug=${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (res.ok) {
      category = await res.json();
    }
  } catch (err) {
    console.error("Category root fetch error:", err);
  }

  if (!category) {
    notFound();
  }

  const schemaJson = cleanSchemaMarkup(category?.schema_markup);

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
