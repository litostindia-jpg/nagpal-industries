export function getCategoryImages(category) {
  if (!category) return [];
  if (Array.isArray(category.images) && category.images.length > 0) {
    return category.images;
  }
  return category.image ? [category.image] : [];
}

export function cleanSchemaMarkup(rawSchema) {
  if (!rawSchema || typeof rawSchema !== "string") return "";

  return rawSchema
    .trim()
    .replace(/^<script[^>]*type=["']application\/ld\+json["'][^>]*>/i, "")
    .replace(/<\/script>$/i, "")
    .trim();
}

function upsertMeta(attrName, attrValue, content) {
  if (!content) return;
  let tag = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

export function syncBrowserCanonical(customUrl = "") {
  if (typeof window === "undefined") return;

  const autoUrl = `${window.location.origin}${window.location.pathname}${window.location.search}`;
  const targetUrl = customUrl && customUrl.trim() ? customUrl.trim() : autoUrl;

  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", targetUrl);
  upsertMeta("property", "og:url", targetUrl);
}

export function syncCategoryDocumentSeo(activeCategory) {
  const existingSchema = document.getElementById("category-schema-jsonld");

  if (!activeCategory) {
    document.title = "Our Product Lines | Nagpal Natraj";
    syncBrowserCanonical();
    if (existingSchema) {
      existingSchema.remove();
    }
    return;
  }

  const title =
    activeCategory.seo_title ||
    activeCategory.title ||
    `${activeCategory.name} | Nagpal Natraj`;
  const description =
    activeCategory.seo_description ||
    `Explore ${activeCategory.name} machinery at Nagpal Natraj.`;
  const ogTitle = activeCategory.og_title || title;
  const ogDescription = activeCategory.og_description || description;
  const ogImage = activeCategory.og_image || getCategoryImages(activeCategory)[0] || "";

  document.title = title;
  upsertMeta("name", "description", description);
  upsertMeta("name", "keywords", activeCategory.seo_keywords || "");
  upsertMeta("name", "robots", activeCategory.meta_robots || "index, follow");
  upsertMeta("property", "og:title", ogTitle);
  upsertMeta("property", "og:description", ogDescription);
  if (ogImage) upsertMeta("property", "og:image", ogImage);
  upsertMeta("name", "twitter:title", activeCategory.twitter_title || ogTitle);
  upsertMeta("name", "twitter:description", activeCategory.twitter_description || ogDescription);

  const fallbackCatUrl = `${window.location.origin}/${encodeURIComponent(activeCategory.slug)}`;
  syncBrowserCanonical(activeCategory.canonical_url?.trim() || fallbackCatUrl);

  const cleanedSchema = cleanSchemaMarkup(activeCategory.schema_markup);
  if (cleanedSchema) {
    let script = existingSchema;
    if (!script) {
      script = document.createElement("script");
      script.id = "category-schema-jsonld";
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }
    script.textContent = cleanedSchema;
  } else if (existingSchema) {
    existingSchema.remove();
  }
}

export function clearCategorySchema() {
  const schemaEl = document.getElementById("category-schema-jsonld");
  if (schemaEl) {
    schemaEl.remove();
  }
}
