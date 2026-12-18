import { cleanSchemaMarkup } from "../../lib/categorySeo";
import { getStaticPageSeoBundle } from "../../lib/seoMetadata";

const ABOUT_DEFAULTS = {
  title: "About Us - Nagpal Natraj Industries",
  description:
    "Discover the engineering prowess and decades of innovation behind Nagpal Natraj Industries since 1952.",
  path: "/about",
};

export async function generateMetadata() {
  const { metadata } = await getStaticPageSeoBundle("about", ABOUT_DEFAULTS);
  return metadata;
}

export default async function AboutLayout({ children }) {
  const { pageSeo } = await getStaticPageSeoBundle("about", ABOUT_DEFAULTS);
  const schemaJson = cleanSchemaMarkup(pageSeo?.schema_markup);

  return (
    <>
      {schemaJson && (
        <script
          id="about-schema-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaJson }}
        />
      )}
      {children}
    </>
  );
}
