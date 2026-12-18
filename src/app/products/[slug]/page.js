import { redirect } from "next/navigation";
import ProductDetailClient from "../../../components/ProductDetailClient";

export default async function LegacyProductDetailPage({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

  try {
    const res = await fetch(`${apiBaseUrl}/products?slug=${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const product = await res.json();
      if (product?.category?.slug) {
        redirect(`/${encodeURIComponent(product.category.slug)}/${encodeURIComponent(product.slug)}`);
      }
    }
  } catch (err) {
    console.error("Legacy product redirect fetch error:", err);
  }

  return <ProductDetailClient initialProductSlug={slug} />;
}
