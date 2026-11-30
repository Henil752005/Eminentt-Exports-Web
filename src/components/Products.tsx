"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { CatalogueCategory, CatalogueProduct } from "@/lib/server/catalogue";
import ProductCard from "@/components/catalogue/ProductCard";
import { useReveal } from "@/lib/hooks";
import { ArrowRightIcon } from "@/components/Icons";

export default function Products({ categories, products = [] }: { categories: CatalogueCategory[]; products?: CatalogueProduct[] }) {
  const { ref: headerRef, visible: headerVisible } = useReveal(0.1);
  const { ref: gridRef, visible: gridVisible } = useReveal(0.1);
  const [search, setSearch] = useState("");
  const [application, setApplication] = useState("");
  const applications = useMemo(
    () => [...new Set([...categories.flatMap((category) => category.applications), ...products.flatMap((product) => product.applications)])].sort((a, b) => a.localeCompare(b)),
    [categories, products],
  );
  const matchingProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return products.filter((product) => {
      const productCategory = categories.find((category) => category.id === product.categoryId);
      const matchesApplication = !application || product.applications.includes(application) || productCategory?.applications.includes(application);
      const searchableText = [
        product.name,
        product.chemicalName,
        product.casNumber,
        product.hsCode,
        product.grade,
        product.shortDescription,
        product.fullDescription,
        product.categoryName,
        product.subcategoryName,
        ...product.applications,
      ].join(" ").toLocaleLowerCase();
      return matchesApplication && (!query || searchableText.includes(query));
    });
  }, [application, categories, products, search]);
  const visibleCategories = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return categories.filter((category) => {
      const matchesApplication = !application || category.applications.includes(application);
      const searchableText = [
        category.name,
        category.description,
        ...category.applications,
        ...category.subcategories.map((subcategory) => subcategory.name),
        ...products.filter((product) => product.categoryId === category.id).flatMap((product) => [product.name, product.chemicalName, product.casNumber, product.hsCode, product.grade, ...product.applications]),
      ].join(" ").toLocaleLowerCase();
      return matchesApplication && (!query || searchableText.includes(query));
    });
  }, [application, categories, products, search]);
  const chemicals = visibleCategories.filter((item) => /chemical|petrochemical|fertilizer/i.test(item.name));
  const industrialRaw = visibleCategories.filter((item) => !chemicals.includes(item));

  function categoryCard(category: CatalogueCategory, index: number) {
    return <article key={category.id} className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-navy/[0.06] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-champagne/20 hover:shadow-[0_20px_60px_rgba(10,22,40,0.12)] ${gridVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`} style={{ transitionDelay: `${Math.min(index, 5) * 70}ms` }}>
      <Link href={`/products/${category.slug}`} className="flex h-full flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-champagne">
        <div className="relative h-48 overflow-hidden sm:h-52"><Image src={category.image || "/images/products/industrial-chemicals.jpg"} alt={category.name} fill sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw" className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-navy/65 via-navy/15 to-transparent"/><span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-navy">{category.subcategories.length} subcategories</span><h3 className="absolute bottom-4 left-4 right-4 text-xl font-bold text-white drop-shadow-lg">{category.name}</h3></div>
        <div className="flex flex-1 flex-col p-4 sm:p-5"><p className="mb-4 line-clamp-3 text-sm leading-relaxed text-text-secondary">{category.description}</p>{category.applications.length > 0 && <div className="mb-4 flex flex-wrap gap-1.5">{category.applications.slice(0,3).map((application) => <span key={application} className="rounded-lg bg-navy/[0.04] px-2.5 py-1 text-[11px] font-medium text-text-secondary">{application}</span>)}</div>}
          {category.subcategories.length > 0 && <div className="mb-4 flex flex-wrap gap-1.5">{category.subcategories.slice(0,4).map((subcategory) => <span key={subcategory.id} className="rounded-md border border-navy/[0.06] bg-navy/[0.03] px-2 py-0.5 text-[11px] text-text-secondary">{subcategory.name}</span>)}{category.subcategories.length > 4 && <span className="rounded-md bg-champagne/10 px-2 py-0.5 text-[11px] text-champagne">+{category.subcategories.length - 4} more</span>}</div>}
          <span className="mt-auto flex min-h-11 items-center justify-between border-t border-navy/[0.06] pt-3 text-sm font-semibold text-navy transition-colors group-hover:text-champagne">Browse category <ArrowRightIcon size={16} className="transition-transform group-hover:translate-x-1" /></span>
        </div>
      </Link>
    </article>;
  }

  function categoryGroup(title: string, items: CatalogueCategory[], offset: number) {
    if (!items.length) return null;
    return <div><div className="mb-8 flex items-center gap-3 sm:mb-10 sm:gap-4"><h3 className="whitespace-nowrap text-xs font-semibold uppercase tracking-[0.2em] text-champagne">{title}</h3><div className="h-px flex-1 bg-gradient-to-r from-champagne/50 to-transparent"/></div><div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7">{items.map((item,index) => categoryCard(item,offset+index))}</div></div>;
  }

  return <section id="products" className="relative overflow-hidden bg-white/50 py-20 sm:py-24 md:py-32">
    <div className="container-premium"><div className="glass-section p-6 sm:p-10 md:p-14">
      <div ref={headerRef} className={`mx-auto mb-14 max-w-3xl text-center transition-all duration-700 sm:mb-18 md:mb-20 ${headerVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}>
        <h2 className="mb-4 text-3xl font-bold text-navy sm:mb-6 sm:text-4xl md:text-5xl">Our Products</h2><div className="mx-auto mb-4 h-1 w-24 bg-gradient-to-r from-transparent via-champagne to-transparent sm:mb-6"/><p className="mx-auto max-w-2xl px-2 text-base text-text-secondary sm:px-0 sm:text-lg">Industrial materials sourced with quality, consistency and global supply requirements in mind.</p>
      </div>
      <div className="mx-auto mb-8 grid max-w-4xl gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(220px,0.55fr)] sm:gap-4">
        <div>
          <label htmlFor="catalogue-search" className="sr-only">Search product categories</label>
          <input id="catalogue-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products, CAS, grade, category, application" className="form-input" />
        </div>
        <div>
          <label htmlFor="catalogue-application" className="sr-only">Filter by application</label>
          <select id="catalogue-application" value={application} onChange={(event) => setApplication(event.target.value)} className="form-input">
            <option value="">All applications</option>
            {applications.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
      </div>
      <p className="mb-6 text-center text-sm text-text-muted" aria-live="polite">{matchingProducts.length > 0 ? `${matchingProducts.length} ${matchingProducts.length === 1 ? "product" : "products"} · ` : ""}{visibleCategories.length} {visibleCategories.length === 1 ? "category" : "categories"}</p>
      <div ref={gridRef} className="space-y-12 sm:space-y-16">
        {matchingProducts.length > 0 && <div><div className="mb-8 flex items-center gap-3 sm:mb-10 sm:gap-4"><h3 className="whitespace-nowrap text-xs font-semibold uppercase tracking-[0.2em] text-champagne">Matching products</h3><div className="h-px flex-1 bg-gradient-to-r from-champagne/50 to-transparent"/></div><div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7">{matchingProducts.map((product) => <ProductCard key={product.id} product={product}/>)}</div></div>}
        {categoryGroup("Chemicals",chemicals,0)}{categoryGroup("Industrial Raw Materials",industrialRaw,chemicals.length)}
        {visibleCategories.length === 0 && matchingProducts.length === 0 && <div className="rounded-2xl border border-dashed border-navy/15 bg-white p-8 text-center"><p className="text-sm text-text-secondary">No products or categories match those filters.</p><button type="button" onClick={() => { setSearch(""); setApplication(""); }} className="mt-3 text-sm font-semibold text-navy underline decoration-champagne underline-offset-4">Clear filters</button></div>}
        {!categories.length && <div className="rounded-2xl border border-dashed border-navy/15 bg-white p-10 text-center text-sm text-text-secondary">Our catalogue is being updated. Contact us for product availability.</div>}
      </div>
    </div></div>
  </section>;
}
