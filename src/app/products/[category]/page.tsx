import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCategories, getProducts, getSlugRedirect } from "@/lib/server/catalogue";
import ProductCard from "@/components/catalogue/ProductCard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ category: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug } = await params;
  const category = getCategories().find((item) => item.slug === slug);
  if (!category) return { title: "Product category not found" };
  return { title: category.name, description: category.description, alternates: { canonical: `/products/${category.slug}` } };
}
export default async function CategoryPage({ params }: Props) {
  const { category: slug } = await params;
  const category = getCategories().find((item) => item.slug === slug);
  if (!category) { const old = getSlugRedirect(`/products/${slug}`); if (old) redirect(old); notFound(); }
  const products = getProducts({ categorySlug: category.slug });
  return <main className="min-h-screen bg-background pb-20 pt-8 sm:pb-28 sm:pt-12"><div className="container-premium">
    <nav aria-label="Breadcrumb" className="mb-7 text-sm text-text-muted"><Link href="/" className="hover:text-navy">Home</Link><span className="mx-2">/</span><Link href="/#products" className="hover:text-navy">Products</Link><span className="mx-2">/</span><span className="text-navy">{category.name}</span></nav>
    <header className="grid items-center gap-7 rounded-3xl border border-navy/[0.06] bg-white p-5 sm:p-8 md:grid-cols-[1fr_0.8fr] md:p-10">{category.image && <div className="relative order-first aspect-[16/9] overflow-hidden rounded-2xl bg-navy/[0.04] md:order-last md:aspect-[4/3]"><Image src={category.image} alt={category.name} fill priority sizes="(max-width: 767px) 100vw, 40vw" className="object-cover"/></div>}<div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne">Product category</p><h1 className="mt-3 text-3xl font-bold text-navy sm:text-4xl">{category.name}</h1><p className="mt-4 leading-relaxed text-text-secondary">{category.description}</p></div></header>
    {category.subcategories.length > 0 && <section className="mt-12"><h2 className="text-2xl font-bold text-navy">Browse subcategories</h2><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{category.subcategories.map((sub) => <Link key={sub.id} href={`/products/${category.slug}/${sub.slug}`} className="group rounded-2xl border border-navy/[0.07] bg-white p-5 transition hover:-translate-y-0.5 hover:border-champagne/30 hover:shadow-lg"><span className="text-lg font-semibold text-navy group-hover:text-champagne">{sub.name}</span><p className="mt-1 text-sm text-text-secondary">{sub.productCount} {sub.productCount === 1 ? "product" : "products"}</p></Link>)}</div></section>}
    {products.length > 0 && <section className="mt-12"><h2 className="text-2xl font-bold text-navy">Published products</h2><div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => <ProductCard key={product.id} product={product}/>)}</div></section>}
    {products.length === 0 && category.subcategories.every((sub) => sub.productCount === 0) && <div className="mt-10 rounded-2xl border border-dashed border-navy/15 bg-white p-8 text-center"><p className="text-text-secondary">Product details for this category are available on request.</p><Link href={`/?product=${encodeURIComponent(category.name)}#rfq`} className="btn-primary mt-5">Request product information</Link></div>}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "/" }, { "@type": "ListItem", position: 2, name: "Products", item: "/#products" }, { "@type": "ListItem", position: 3, name: category.name, item: `/products/${category.slug}` }] }).replace(/</g, "\\u003c") }}/>
  </div></main>;
}
