import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getProductByPath, getProducts, getSlugRedirect } from "@/lib/server/catalogue";
import { isAdminRequest } from "@/lib/server/auth";
import ProductCard from "@/components/catalogue/ProductCard";
import ProductGallery from "@/components/catalogue/ProductGallery";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ category: string; subcategory: string; product: string }>; searchParams: Promise<{ preview?: string }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ category, subcategory, product: slug }, query] = await Promise.all([params, searchParams]);
  const preview = query.preview === "1" && await isAdminRequest();
  const product = getProductByPath(category, subcategory, slug, preview);
  if (!product) return { title: "Product not found", robots: { index: false, follow: false } };
  const title = product.seoTitle || product.name;
  const description = product.seoDescription || product.shortDescription;
  const image = product.images[0];
  return {
    title, description,
    robots: preview ? { index: false, follow: false } : undefined,
    alternates: { canonical: `/products/${category}/${subcategory}/${slug}` },
    openGraph: { title, description, images: image ? [{ url: image.url, alt: image.alt || product.name }] : undefined },
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ category: categorySlug, subcategory: subcategorySlug, product: productSlug }, query] = await Promise.all([params, searchParams]);
  const preview = query.preview === "1" && await isAdminRequest();
  const product = getProductByPath(categorySlug, subcategorySlug, productSlug, preview);
  if (!product) { if (!preview) { const old = getSlugRedirect(`/products/${categorySlug}/${subcategorySlug}/${productSlug}`); if (old) redirect(old); } notFound(); }
  const related = getProducts({ categorySlug, subcategorySlug }).filter((item) => item.id !== product.id).slice(0,3);
  const technical = [
    ["Chemical name", product.chemicalName], ["CAS number", product.casNumber], ["Molecular formula", product.molecularFormula], ["HS / HSN code", product.hsCode],
    ["Grade", product.grade], ["Purity / concentration", product.purity], ["Physical appearance", product.appearance],
    ...Object.entries(product.specifications),
  ].filter(([, value]) => String(value).trim());
  const inquiryHref = `/?product=${encodeURIComponent(product.slug)}#rfq`;
  const jsonData = { "@context": "https://schema.org", "@type": "Product", name: product.name, description: product.shortDescription || product.fullDescription, image: product.images.map((image) => image.url), category: `${product.categoryName} / ${product.subcategoryName}`, sku: product.hsCode || undefined, additionalProperty: technical.map(([name, value]) => ({ "@type": "PropertyValue", name, value })) };
  const safeJson = JSON.stringify(jsonData).replace(/</g, "\\u003c");
  const breadcrumbData = JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "/" }, { "@type": "ListItem", position: 2, name: "Products", item: "/#products" }, { "@type": "ListItem", position: 3, name: product.categoryName, item: `/products/${categorySlug}` }, { "@type": "ListItem", position: 4, name: product.subcategoryName, item: `/products/${categorySlug}/${subcategorySlug}` }, { "@type": "ListItem", position: 5, name: product.name, item: `/products/${categorySlug}/${subcategorySlug}/${productSlug}` }] }).replace(/</g, "\\u003c");

  return <main className="min-h-screen bg-background pb-20 pt-8 sm:pb-28 sm:pt-12"><div className="container-premium">
    <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-y-1 text-sm text-text-muted"><Link href="/" className="hover:text-navy">Home</Link><span className="mx-2">/</span><Link href="/#products" className="hover:text-navy">Products</Link><span className="mx-2">/</span><Link href={`/products/${categorySlug}`} className="hover:text-navy">{product.categoryName}</Link><span className="mx-2">/</span><Link href={`/products/${categorySlug}/${subcategorySlug}`} className="hover:text-navy">{product.subcategoryName}</Link><span className="mx-2">/</span><span className="text-navy">{product.name}</span></nav>
    {preview && <p className="mb-5 rounded-xl border border-champagne/30 bg-champagne/10 p-3 text-sm font-semibold text-navy">Admin preview · this product is not publicly visible.</p>}
    <section className="grid items-start gap-8 md:grid-cols-2 md:gap-12"><ProductGallery images={product.images} productName={product.name}/><div className="pt-2"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne">{product.categoryName} · {product.subcategoryName}</p><h1 className="mt-3 text-3xl font-bold leading-tight text-navy sm:text-4xl md:text-5xl">{product.name}</h1>{product.shortDescription && <p className="mt-4 text-base leading-relaxed text-text-secondary sm:text-lg">{product.shortDescription}</p>}{product.fullDescription && <div className="mt-5 space-y-3 text-sm leading-relaxed text-text-secondary sm:text-base">{renderMarkdown(product.fullDescription)}</div>}
      <div className="mt-7 flex flex-wrap items-center gap-3"><Link href={inquiryHref} className="btn-primary">Request a Quote <span aria-hidden>→</span></Link><span className="text-sm text-text-muted">Product availability and pricing upon inquiry</span></div>
      {product.exportAvailability && <p className="mt-5 text-sm"><span className="font-semibold text-navy">Export availability:</span> <span className="text-text-secondary">{product.exportAvailability}</span></p>}
      {product.moq && <p className="mt-2 text-sm"><span className="font-semibold text-navy">Minimum order quantity:</span> <span className="text-text-secondary">{product.moq}</span></p>}
    </div></section>

    {technical.length > 0 && <section className="mt-14 rounded-3xl border border-navy/[0.07] bg-white p-5 sm:mt-20 sm:p-8"><h2 className="text-2xl font-bold text-navy">Technical specifications</h2><dl className="mt-5 divide-y divide-navy/[0.07]">{technical.map(([label,value]) => <div key={label} className="grid gap-1 py-3 sm:grid-cols-[minmax(180px,0.45fr)_1fr] sm:gap-5"><dt className="text-sm font-medium text-text-muted">{label}</dt><dd className="text-sm text-navy">{String(value)}</dd></div>)}</dl></section>}
    {product.applications.length > 0 && <section className="mt-12"><h2 className="text-2xl font-bold text-navy">Applications</h2><ul className="mt-4 grid gap-3 sm:grid-cols-2">{product.applications.map((application) => <li key={application} className="rounded-xl bg-white px-4 py-3 text-sm text-text-secondary">{application}</li>)}</ul></section>}
    {product.features.length > 0 && <section className="mt-12"><h2 className="text-2xl font-bold text-navy">Features and benefits</h2><ul className="mt-4 grid gap-3 sm:grid-cols-2">{product.features.map((feature) => <li key={feature} className="rounded-xl bg-white px-4 py-3 text-sm text-text-secondary">{feature}</li>)}</ul></section>}
    {product.packaging.length > 0 && <section className="mt-12"><h2 className="text-2xl font-bold text-navy">Packaging options</h2><div className="mt-4 flex flex-wrap gap-2">{product.packaging.map((item) => <span key={item} className="rounded-full border border-navy/10 bg-white px-4 py-2 text-sm text-text-secondary">{item}</span>)}</div></section>}
    {related.length > 0 && <section className="mt-16"><h2 className="text-2xl font-bold text-navy">Related products</h2><div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((item) => <ProductCard key={item.id} product={item}/>)}</div></section>}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson }}/><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbData }}/>
  </div></main>;
}

function renderMarkdown(value: string) {
  const blocks = value.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  return blocks.map((block, index) => {
    const lines = block.split("\n");
    if (lines.every((line) => line.startsWith("- "))) return <ul key={index} className="list-disc space-y-1 pl-5">{lines.map((line,itemIndex) => <li key={itemIndex}>{inlineMarkdown(line.slice(2))}</li>)}</ul>;
    return <p key={index}>{lines.map((line,lineIndex) => <span key={lineIndex}>{inlineMarkdown(line)}{lineIndex < lines.length - 1 && <br/>}</span>)}</p>;
  });
}
function inlineMarkdown(value: string) {
  return value.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part,index) => part.startsWith("**") && part.endsWith("**") ? <strong key={index}>{part.slice(2,-2)}</strong> : part.startsWith("*") && part.endsWith("*") ? <em key={index}>{part.slice(1,-1)}</em> : part);
}
