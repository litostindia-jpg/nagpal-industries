import { redirect } from "next/navigation";
import ProductsCatalogClient from "../../components/ProductsCatalogClient";
import { cleanSchemaMarkup } from "../../lib/categorySeo";
import { getStaticPageSeoBundle } from "../../lib/seoMetadata";

const PRODUCTS_INDEX_DEFAULTS = {
  title: "Our Product Lines | Nagpal Natraj",
  description:
    "Explore our complete catalog of industrial corrugation machinery at Nagpal Natraj.",
  path: "/products",
};

export async function generateMetadata({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const slug = resolvedSearchParams?.category;
  if (slug) {
    redirect(`/${encodeURIComponent(slug)}`);
  }

  const { metadata } = await getStaticPageSeoBundle("products", PRODUCTS_INDEX_DEFAULTS);
  return metadata;
}

export default async function ProductsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const slug = resolvedSearchParams?.category || null;
  if (slug) {
    redirect(`/${encodeURIComponent(slug)}`);
  }

  const { pageSeo } = await getStaticPageSeoBundle("products", PRODUCTS_INDEX_DEFAULTS);
  const schemaJson = cleanSchemaMarkup(pageSeo?.schema_markup);

  return (
    <>
      {schemaJson && (
        <script
          id="category-schema-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaJson }}
        />
      )}
      <ProductsCatalogClient initialCategorySlug={null} />
    </>
  );
}
