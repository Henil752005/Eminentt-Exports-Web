import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCategories, getProducts, getSlugRedirect, getSubcategoryByPath } from "@/lib/server/catalogue";
import ProductCard from "@/components/catalogue/ProductCard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ category: string; subcategory: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, subcategory } = await params;
  const found = getSubcategoryByPath(category, subcategory);
  return found ? { title: found.name, description: found.description || `Browse ${found.name} in ${category}.`, alternates: { canonical: `/products/${category}/${subcategory}` } } : { title: "Subcategory not found" };
}
export default async function SubcategoryPage({ params }: Props) {
  const { category: categorySlug, subcategory: subcategorySlug } = await params;
  const category = getCategories().find((item) => item.slug === categorySlug);
  const subcategory = getSubcategoryByPath(categorySlug, subcategorySlug);
  if (!category || !subcategory) { const old = getSlugRedirect(`/products/${categorySlug}/${subcategorySlug}`); if (old) redirect(old); notFound(); }
  const products = getProducts({ categorySlug, subcategorySlug });
  return <main className="min-h-screen bg-background pb-20 pt-8 sm:pb-28 sm:pt-12"><div className="container-premium">
    <nav aria-label="Breadcrumb" className="mb-7 text-sm text-text-muted"><Link href="/" className="hover:text-navy">Home</Link><span className="mx-2">/</span><Link href="/#products" className="hover:text-navy">Products</Link><span className="mx-2">/</span><Link href={`/products/${category.slug}`} className="hover:text-navy">{category.name}</Link><span className="mx-2">/</span><span className="text-navy">{subcategory.name}</span></nav>
    <header className="max-w-3xl"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne">{category.name}</p><h1 className="mt-3 text-3xl font-bold text-navy sm:text-4xl">{subcategory.name}</h1>{subcategory.description && <p className="mt-4 leading-relaxed text-text-secondary">{subcategory.description}</p>}</header>
    {products.length ? <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => <ProductCard key={product.id} product={product}/>)}</div> : <div className="mt-8 rounded-2xl border border-dashed border-navy/15 bg-white p-8 text-center"><p className="text-text-secondary">Product details in this subcategory are available on request.</p><Link href={`/?product=${encodeURIComponent(subcategory.name)}#rfq`} className="btn-primary mt-5">Request product information</Link></div>}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "/" }, { "@type": "ListItem", position: 2, name: category.name, item: `/products/${category.slug}` }, { "@type": "ListItem", position: 3, name: subcategory.name, item: `/products/${category.slug}/${subcategory.slug}` }] }).replace(/</g, "\\u003c") }}/>
  </div></main>;
}
