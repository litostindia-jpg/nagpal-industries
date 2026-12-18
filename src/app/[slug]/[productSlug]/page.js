import { notFound, redirect } from "next/navigation";
import ProductDetailClient from "../../../components/ProductDetailClient";

export default async function CategoryProductPage({ params }) {
  const resolvedParams = await params;
  const catSlug = resolvedParams?.slug;
  const productSlug = resolvedParams?.productSlug;
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

  let product = null;
  try {
    const res = await fetch(`${apiBaseUrl}/products?slug=${encodeURIComponent(productSlug)}`, {
      cache: "no-store",
    });
    if (res.ok) {
      product = await res.json();
    }
  } catch (err) {
    console.error("Category product fetch error:", err);
  }

  if (!product) {
    notFound();
  }

  if (product.category?.slug && product.category.slug !== catSlug) {
    redirect(`/${encodeURIComponent(product.category.slug)}/${encodeURIComponent(product.slug)}`);
  }

  return <ProductDetailClient initialProductSlug={productSlug} />;
}
