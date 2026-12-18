export async function fetchRootSlugEntity(slug) {
  if (!slug) return { type: null, data: null };
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
  const encoded = encodeURIComponent(slug);

  const [catRes, prodRes] = await Promise.all([
    fetch(`${apiBaseUrl}/categories?slug=${encoded}`, { cache: "no-store" }).catch(() => null),
    fetch(`${apiBaseUrl}/products?slug=${encoded}`, { cache: "no-store" }).catch(() => null),
  ]);

  if (catRes && catRes.ok) {
    const category = await catRes.json().catch(() => null);
    if (category && category.id) {
      return { type: "category", data: category };
    }
  }

  if (prodRes && prodRes.ok) {
    const product = await prodRes.json().catch(() => null);
    if (product && product.id) {
      return { type: "product", data: product };
    }
  }

  return { type: null, data: null };
}
