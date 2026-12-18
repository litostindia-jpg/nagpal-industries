export function toSlug(value) {
  return (value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function getProductHref(product) {
  if (!product?.slug) return "/products";
  const catSlug = product.category?.slug;
  return catSlug ? `/${catSlug}/${product.slug}` : `/products/${product.slug}`;
}

export function sanitizeSlugInput(value) {
  return (value || "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/--+/g, "-")
    .replace(/^-+/, "");
}
