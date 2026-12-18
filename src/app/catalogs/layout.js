import { cleanSchemaMarkup } from "../../lib/categorySeo";
import { getStaticPageSeoBundle } from "../../lib/seoMetadata";

const CATALOGS_DEFAULTS = {
  title: "Our Catalogs - Nagpal Natraj Industries",
  description:
    "View and download our latest machinery brochures, product specifications, and company catalogs.",
  path: "/catalogs",
};

export async function generateMetadata() {
  const { metadata } = await getStaticPageSeoBundle("catalogs", CATALOGS_DEFAULTS);
  return metadata;
}

export default async function CatalogsLayout({ children }) {
  const { pageSeo } = await getStaticPageSeoBundle("catalogs", CATALOGS_DEFAULTS);
  const schemaJson = cleanSchemaMarkup(pageSeo?.schema_markup);

  return (
    <>
      {schemaJson && (
        <script
          id="catalogs-schema-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaJson }}
        />
      )}
      {children}
    </>
  );
}
