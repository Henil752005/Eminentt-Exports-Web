import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/server/catalogue";
import { SEO } from "@/lib/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = SEO.url.replace(/\/$/, "");
  const categories = getCategories().flatMap((category) => [
    { url: `${base}/products/${category.slug}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 },
    ...category.subcategories.map((subcategory) => ({ url: `${base}/products/${category.slug}/${subcategory.slug}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.6 })),
  ]);
  const products = getProducts().map((product) => ({ url: `${base}/products/${product.categorySlug}/${product.subcategorySlug}/${product.slug}`, lastModified: new Date(product.updatedAt), changeFrequency: "monthly" as const, priority: 0.7 }));
  return [{ url: base, lastModified: new Date(), changeFrequency: "weekly", priority: 1 }, ...categories, ...products];
}
