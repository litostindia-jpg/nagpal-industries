import { notFound } from "next/navigation";
import ProductsCatalogClient from "../../components/ProductsCatalogClient";
import ProductDetailClient from "../../components/ProductDetailClient";
import { cleanSchemaMarkup } from "../../lib/categorySeo";
import { fetchRootSlugEntity } from "../../lib/rootEntity";

export default async function RootEntityPage({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;

  const { type, data } = await fetchRootSlugEntity(slug);

  if (!type || !data) {
    notFound();
  }

  const schemaJson = cleanSchemaMarkup(data?.schema_markup);
  const schemaId = type === "category" ? "category-schema-jsonld" : "product-schema-jsonld";

  return (
    <>
      {schemaJson && (
        <script
          id={schemaId}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaJson }}
        />
      )}
      {type === "category" ? (
        <ProductsCatalogClient initialCategorySlug={slug} />
      ) : (
        <ProductDetailClient initialProductSlug={data.slug || slug} />
      )}
    </>
  );
}
