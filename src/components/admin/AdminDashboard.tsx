"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { CatalogueCategory, CatalogueImage, CatalogueProduct } from "@/lib/server/catalogue";

type Tab = "products" | "categories";
type ProductDraft = {
  name: string; slug: string; categoryId: string; subcategoryId: string; shortDescription: string; fullDescription: string;
  specifications: string; applications: string; features: string; chemicalName: string; casNumber: string; molecularFormula: string;
  hsCode: string; grade: string; purity: string; appearance: string; packaging: string; moq: string; exportAvailability: string;
  seoTitle: string; seoDescription: string; status: string; images: CatalogueImage[];
};
type CategoryDraft = { id: string; categoryId: string; name: string; slug: string; description: string; applications: string; image: string; displayOrder: string; status: "published" | "hidden" };
const emptyProduct = (): ProductDraft => ({
  name: "", slug: "", categoryId: "", subcategoryId: "", shortDescription: "", fullDescription: "", specifications: "", applications: "", features: "",
  chemicalName: "", casNumber: "", molecularFormula: "", hsCode: "", grade: "", purity: "", appearance: "", packaging: "", moq: "", exportAvailability: "",
  seoTitle: "", seoDescription: "", status: "draft", images: [],
});
const emptyCategory = (): CategoryDraft => ({ id: "", categoryId: "", name: "", slug: "", description: "", applications: "", image: "", displayOrder: "0", status: "published" });
const slugify = (value: string) => value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function api<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(url, { method, headers: body === undefined ? undefined : { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "The request could not be completed.");
  return result as T;
}

export default function AdminDashboard() {
  const [tab, setTab] = useState<Tab>("products");
  const [products, setProducts] = useState<CatalogueProduct[]>([]);
  const [categories, setCategories] = useState<CatalogueCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterSubcategory, setFilterSubcategory] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [editingId, setEditingId] = useState("");
  const [productDraft, setProductDraft] = useState<ProductDraft>(emptyProduct);
  const [productOpen, setProductOpen] = useState(false);
  const [productDirty, setProductDirty] = useState(false);
  const [categoryDraft, setCategoryDraft] = useState<CategoryDraft>(emptyCategory);
  const [categoryType, setCategoryType] = useState<"category" | "subcategory">("category");
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [categoryDirty, setCategoryDirty] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async () => {
    const [productResult, categoryResult] = await Promise.all([
      api<{ products: CatalogueProduct[] }>("/api/admin/products"),
      api<{ categories: CatalogueCategory[] }>("/api/admin/categories"),
    ]);
    setProducts(productResult.products); setCategories(categoryResult.categories);
  }, []);

  useEffect(() => { let active = true; const task = window.setTimeout(() => { refresh().catch((issue) => { if (active) setError(issue instanceof Error ? issue.message : "Could not load catalogue."); }).finally(() => { if (active) setLoading(false); }); }, 0); return () => { active = false; window.clearTimeout(task); }; }, [refresh]);
  useEffect(() => {
    const dirty = productOpen ? productDirty : categoryOpen && categoryDirty;
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [productOpen, productDirty, categoryOpen, categoryDirty]);
  useEffect(() => { if (!notice && !error) return; const timer = window.setTimeout(() => { setNotice(""); setError(""); }, 5000); return () => window.clearTimeout(timer); }, [notice, error]);

  const filteredProducts = useMemo(() => products.filter((product) => {
    const query = search.trim().toLowerCase();
    return (!query || [product.name, product.slug, product.casNumber, product.hsCode].some((value) => value.toLowerCase().includes(query)))
      && (!filterCategory || product.categoryId === filterCategory)
      && (!filterSubcategory || product.subcategoryId === filterSubcategory)
      && (!filterStatus || product.status === filterStatus);
  }).sort((a, b) => sortBy === "updated" ? b.updatedAt.localeCompare(a.updatedAt) : a.name.localeCompare(b.name)), [products, search, filterCategory, filterSubcategory, filterStatus, sortBy]);

  const counts = useMemo(() => ({
    categories: categories.length,
    subcategories: categories.reduce((total, item) => total + item.subcategories.length, 0),
    products: products.length,
    published: products.filter((item) => item.status === "published").length,
    drafts: products.filter((item) => item.status === "draft").length,
  }), [categories, products]);

  function openNewProduct() {
    const category = categories.find((item) => item.status === "published") ?? categories[0];
    setEditingId(""); setProductDraft({ ...emptyProduct(), categoryId: category?.id ?? "", subcategoryId: category?.subcategories[0]?.id ?? "" });
    setProductDirty(false); setProductOpen(true); setError("");
  }
  function openProduct(product?: CatalogueProduct) {
    if (!product) return openNewProduct();
    setEditingId(product.id);
    setProductDraft({
      ...emptyProduct(), ...product,
      specifications: Object.entries(product.specifications).map(([key, value]) => `${key}: ${value}`).join("\n"),
      applications: product.applications.join("\n"), features: product.features.join("\n"), packaging: product.packaging.join("\n"), images: product.images,
    });
    setProductDirty(false); setProductOpen(true); setError("");
  }
  function updateProduct<K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) {
    setProductDraft((previous) => {
      const next = { ...previous, [key]: value };
      if (key === "name" && !editingId && previous.slug === slugify(previous.name)) next.slug = slugify(String(value));
      return next;
    });
    setProductDirty(true);
  }
  function openCategory(type: "category" | "subcategory", category?: CatalogueCategory, subcategory?: CatalogueCategory["subcategories"][number]) {
    setCategoryType(type); setCategoryDirty(false); setError("");
    if (subcategory && category) setCategoryDraft({ id: subcategory.id, categoryId: category.id, name: subcategory.name, slug: subcategory.slug, description: subcategory.description, applications: "", image: subcategory.image, displayOrder: String(subcategory.displayOrder), status: subcategory.status });
    else if (category) setCategoryDraft({ ...emptyCategory(), ...category, categoryId: category.id, applications: category.applications.join("\n"), displayOrder: String(category.displayOrder) });
    else setCategoryDraft({ ...emptyCategory(), categoryId: categories[0]?.id ?? "" });
    setCategoryOpen(true);
  }
  async function logout() {
    await api("/api/admin/session", "DELETE");
    window.location.replace("/admin/login");
  }
  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setSaving(true);
    const specifications = Object.fromEntries(productDraft.specifications.split("\n").map((line) => line.split(":")).map(([key, ...rest]) => [key?.trim(), rest.join(":").trim()]).filter(([key, value]) => key && value));
    const payload = {
      ...productDraft, specifications,
      applications: productDraft.applications.split("\n").map((item) => item.trim()).filter(Boolean),
      features: productDraft.features.split("\n").map((item) => item.trim()).filter(Boolean),
      packaging: productDraft.packaging.split("\n").map((item) => item.trim()).filter(Boolean),
    };
    try {
      await api(editingId ? `/api/admin/products/${editingId}` : "/api/admin/products", editingId ? "PUT" : "POST", payload);
      await refresh(); setProductOpen(false); setNotice(editingId ? "Product updated." : "Product saved as a draft.");
    } catch (issue) { setError(issue instanceof Error ? issue.message : "Could not save product."); }
    finally { setSaving(false); }
  }
  async function saveCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setSaving(true);
    const payload = { ...categoryDraft, displayOrder: Number(categoryDraft.displayOrder) || 0, applications: categoryDraft.applications.split("\n").map((item) => item.trim()).filter(Boolean) };
    const route = categoryType === "category" ? "/api/admin/categories" : "/api/admin/subcategories";
    const updateRoute = categoryType === "category" ? `/api/admin/categories/${categoryDraft.id}` : `/api/admin/subcategories/${categoryDraft.id}`;
    try {
      await api(categoryDraft.id ? updateRoute : route, categoryDraft.id ? "PUT" : "POST", payload);
      await refresh(); setCategoryOpen(false); setNotice(categoryDraft.id ? "Saved changes." : "Created successfully.");
    } catch (issue) { setError(issue instanceof Error ? issue.message : "Could not save changes."); }
    finally { setSaving(false); }
  }
  async function deleteRecord(url: string, label: string) {
    if (!window.confirm(`Delete ${label}? This cannot be undone.`)) return;
    try { await api(url, "DELETE"); await refresh(); setNotice(`${label} deleted.`); }
    catch (issue) { setError(issue instanceof Error ? issue.message : "Could not delete this item."); }
  }
  async function upload(event: React.ChangeEvent<HTMLInputElement>, onImages: (images: CatalogueImage[]) => void) {
    const files = event.target.files;
    if (!files?.length) return;
    setUploading(true); setError("");
    try {
      const data = new FormData(); Array.from(files).slice(0, 10).forEach((file) => data.append("images", file));
      const response = await fetch("/api/admin/upload", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not upload these images.");
      onImages(result.images); setProductDirty(true);
    } catch (issue) { setError(issue instanceof Error ? issue.message : "Could not upload these images."); }
    finally { setUploading(false); event.target.value = ""; }
  }
  function imageManager(images: CatalogueImage[], onChange: (images: CatalogueImage[]) => void) {
    return <div className="space-y-3">
      <label className="inline-flex cursor-pointer items-center rounded-xl border border-navy/10 px-4 py-2.5 text-sm font-semibold text-navy hover:bg-navy/[0.03]">{uploading ? "Uploading…" : "Upload images"}<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={uploading} onChange={(event) => upload(event, (added) => onChange([...images, ...added].slice(0, 12)))} /></label>
      <p className="text-xs text-text-muted">JPG, PNG or WebP, up to 5 MB each. Up to 12 images.</p>
      {images.map((image, index) => <div key={`${image.url}-${index}`} draggable onDragStart={(event) => event.dataTransfer.setData("text/plain", String(index))} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const from = Number(event.dataTransfer.getData("text/plain")); if (Number.isInteger(from) && from >= 0 && from < images.length) onChange(reorder(images, from, index)); }} className="grid cursor-grab gap-3 rounded-xl border border-navy/10 p-3 active:cursor-grabbing sm:grid-cols-[76px_1fr_auto] sm:items-center">
        <div className="relative h-[76px] w-[76px] overflow-hidden rounded-lg bg-navy/[0.04]"><Image src={image.url} alt={image.alt} fill sizes="76px" className="object-cover" /></div>
        <div className="grid gap-2 sm:grid-cols-2"><input className="form-input !py-2" aria-label={`Image ${index + 1} alt text`} placeholder="Alt text" value={image.alt} onChange={(event) => onChange(images.map((item, at) => at === index ? { ...item, alt: event.target.value } : item))} /><input className="form-input !py-2" aria-label={`Image ${index + 1} caption`} placeholder="Caption (optional)" value={image.caption} onChange={(event) => onChange(images.map((item, at) => at === index ? { ...item, caption: event.target.value } : item))} /></div>
        <div className="flex flex-wrap gap-1"><label className="cursor-pointer rounded-lg px-2 py-2 text-xs font-semibold text-navy hover:bg-navy/5">Replace<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => upload(event, (added) => { if (added[0]) onChange(images.map((item, at) => at === index ? added[0] : item)); })}/></label><button type="button" aria-label="Move image up" disabled={!index} onClick={() => onChange(reorder(images, index, index - 1))} className="rounded-lg px-2 py-2 text-navy hover:bg-navy/5 disabled:opacity-30">↑</button><button type="button" aria-label="Move image down" disabled={index === images.length - 1} onClick={() => onChange(reorder(images, index, index + 1))} className="rounded-lg px-2 py-2 text-navy hover:bg-navy/5 disabled:opacity-30">↓</button><button type="button" onClick={() => onChange(images.filter((_, at) => at !== index))} className="rounded-lg px-2 py-2 text-red-700 hover:bg-red-50">Remove</button></div>
      </div>)}
    </div>;
  }

  const selectedCategory = categories.find((item) => item.id === productDraft.categoryId);
  const statusText = (status: string) => status === "published" ? "Published" : status === "hidden" ? "Hidden" : "Draft";

  return (
    <main className="min-h-screen bg-[#f6f8fa] text-navy">
      <header className="border-b border-navy/[0.08] bg-white">
        <div className="container-premium flex min-h-[76px] items-center justify-between gap-3 py-3">
          <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne">Eminentt Exports</p><h1 className="mt-0.5 text-xl font-bold">Catalogue Manager</h1></div>
          <div className="flex items-center gap-2"><Link href="/" className="hidden rounded-xl px-3 py-2 text-sm font-medium text-text-secondary hover:bg-navy/[0.04] sm:inline-flex">View website</Link><button onClick={logout} className="rounded-xl border border-navy/10 px-3 py-2 text-sm font-semibold hover:bg-navy/[0.04]">Sign out</button></div>
        </div>
      </header>
      <div className="container-premium py-8 sm:py-10">
        {notice && <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{notice}</div>}
        {error && !productOpen && !categoryOpen && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {[["Products", counts.products], ["Published", counts.published], ["Drafts", counts.drafts], ["Categories", counts.categories], ["Subcategories", counts.subcategories]].map(([label, value]) => <div key={label} className="rounded-2xl border border-navy/[0.07] bg-white p-4 sm:p-5"><p className="text-xs font-medium text-text-muted sm:text-sm">{label}</p><p className="mt-1 text-2xl font-bold sm:text-3xl">{value}</p></div>)}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-navy/10">
          <div className="flex gap-1" role="tablist" aria-label="Catalogue management">
            {([["products", "Products"], ["categories", "Categories & subcategories"]] as const).map(([key, label]) => <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`border-b-2 px-3 py-3 text-sm font-semibold transition-colors ${tab === key ? "border-champagne text-navy" : "border-transparent text-text-muted hover:text-navy"}`}>{label}</button>)}
          </div>
          {tab === "products" ? <button onClick={openNewProduct} className="btn-primary !min-h-10 !px-4 !py-2 text-sm">Add product</button> : <div className="flex gap-2"><button onClick={() => openCategory("category")} className="btn-primary !min-h-10 !px-4 !py-2 text-sm">Add category</button><button onClick={() => openCategory("subcategory")} className="rounded-xl border border-navy/10 bg-white px-3 py-2 text-sm font-semibold hover:bg-navy/[0.03]">Add subcategory</button></div>}
        </div>

        {tab === "products" ? <section aria-label="Products">
          {products.length > 0 && <div className="mt-5 rounded-2xl border border-navy/[0.07] bg-white px-4 py-4 sm:px-5"><h2 className="text-sm font-bold">Recently updated</h2><div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">{[...products].sort((a,b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0,5).map((product) => <button key={product.id} onClick={() => openProduct(product)} className="text-left text-sm text-text-secondary underline decoration-navy/20 underline-offset-4 hover:text-navy">{product.name}</button>)}</div></div>}
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input className="form-input !py-2.5 lg:col-span-2" placeholder="Search name, slug, CAS or HS code" value={search} onChange={(event) => setSearch(event.target.value)} />
            <select className="form-input !py-2.5" value={filterCategory} onChange={(event) => { setFilterCategory(event.target.value); setFilterSubcategory(""); }}><option value="">All categories</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
            <select className="form-input !py-2.5" value={filterSubcategory} onChange={(event) => setFilterSubcategory(event.target.value)}><option value="">All subcategories</option>{categories.filter((item) => !filterCategory || item.id === filterCategory).flatMap((item) => item.subcategories.map((sub) => <option key={sub.id} value={sub.id}>{item.name} / {sub.name}</option>))}</select>
            <select className="form-input !py-2.5" value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)}><option value="">All statuses</option><option value="published">Published</option><option value="draft">Draft</option></select>
          </div>
          <div className="mt-4 flex justify-end"><label className="flex items-center gap-2 text-xs font-medium text-text-muted">Sort by<select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="rounded-lg border border-navy/10 bg-white px-2 py-1.5 text-sm text-navy"><option value="name">Name</option><option value="updated">Last updated</option></select></label></div>
          {loading ? <p className="py-16 text-center text-sm text-text-muted">Loading catalogue…</p> : filteredProducts.length ? <div className="mt-3 space-y-3">{filteredProducts.map((product) => <article key={product.id} className="grid gap-3 rounded-2xl border border-navy/[0.07] bg-white p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
            <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">{product.name}</h2><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${product.status === "published" ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-700"}`}>{statusText(product.status)}</span></div><p className="mt-1 truncate text-sm text-text-secondary">{product.categoryName} / {product.subcategoryName} · /{product.slug}</p><p className="mt-1 line-clamp-1 text-xs text-text-muted">{product.shortDescription || "No short description yet."}</p></div>
            <div className="flex flex-wrap gap-2"><button onClick={() => openProduct(product)} className="rounded-lg border border-navy/10 px-3 py-2 text-sm font-semibold hover:bg-navy/[0.04]">Edit</button><button onClick={async () => { try { await api(`/api/admin/products/${product.id}`, "PUT", { ...product, status: product.status === "published" ? "draft" : "published" }); await refresh(); } catch (issue) { setError(issue instanceof Error ? issue.message : "Could not update product."); } }} className="rounded-lg border border-navy/10 px-3 py-2 text-sm font-semibold hover:bg-navy/[0.04]">{product.status === "published" ? "Unpublish" : "Publish"}</button><button onClick={() => window.open(`/products/${product.categorySlug}/${product.subcategorySlug}/${product.slug}?preview=1`, "_blank", "noopener,noreferrer")} className="rounded-lg border border-navy/10 px-3 py-2 text-sm font-semibold hover:bg-navy/[0.04]">Preview</button><button onClick={async () => { const copy = { ...product, id: undefined, name: `${product.name} (copy)`, slug: `${product.slug}-copy-${Date.now().toString(36)}`, status: "draft" }; try { await api("/api/admin/products", "POST", copy); await refresh(); setNotice("Draft copy created."); } catch (issue) { setError(issue instanceof Error ? issue.message : "Could not duplicate product."); } }} className="rounded-lg border border-navy/10 px-3 py-2 text-sm font-semibold hover:bg-navy/[0.04]">Duplicate</button><button onClick={() => deleteRecord(`/api/admin/products/${product.id}`, product.name)} className="rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Delete</button></div>
          </article>)}</div> : <div className="mt-5 rounded-2xl border border-dashed border-navy/15 bg-white px-5 py-14 text-center"><h2 className="font-semibold">{products.length ? "No products match these filters" : "Your product catalogue is ready"}</h2><p className="mx-auto mt-2 max-w-lg text-sm text-text-secondary">Add verified product details to make them available on your public website. New products start as drafts.</p>{!products.length && <button onClick={openNewProduct} className="btn-primary mt-5">Add your first product</button>}</div>}
        </section> : <section className="mt-5 space-y-4" aria-label="Categories and subcategories">
          {categories.map((category) => <article key={category.id} className="rounded-2xl border border-navy/[0.07] bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-bold">{category.name}</h2><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold">{statusText(category.status)}</span></div><p className="mt-1 text-xs text-text-muted">/{category.slug} · Display order {category.displayOrder}</p><p className="mt-2 max-w-3xl text-sm text-text-secondary">{category.description}</p></div><div className="flex gap-2"><button onClick={() => openCategory("category", category)} className="rounded-lg border border-navy/10 px-3 py-2 text-sm font-semibold hover:bg-navy/[0.04]">Edit</button><button onClick={() => deleteRecord(`/api/admin/categories/${category.id}`, category.name)} className="rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Delete</button></div></div>
            <div className="mt-4 border-t border-navy/[0.07] pt-3"><div className="mb-2 flex items-center justify-between"><h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-text-muted">Subcategories ({category.subcategories.length})</h3><button onClick={() => openCategory("subcategory", category)} className="text-sm font-semibold text-navy hover:text-champagne">+ Add subcategory</button></div>{category.subcategories.length ? <div className="divide-y divide-navy/[0.06]">{category.subcategories.map((sub) => <div key={sub.id} className="flex flex-wrap items-center justify-between gap-2 py-3"><div><p className="text-sm font-medium">{sub.name} <span className="ml-1 text-xs text-text-muted">{sub.productCount} products · {statusText(sub.status)}</span></p><p className="mt-0.5 text-xs text-text-muted">/{category.slug}/{sub.slug}</p></div><div className="flex gap-2"><button onClick={() => openCategory("subcategory", category, sub)} className="rounded-lg border border-navy/10 px-3 py-1.5 text-xs font-semibold hover:bg-navy/[0.04]">Edit</button><button onClick={() => deleteRecord(`/api/admin/subcategories/${sub.id}`, sub.name)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button></div></div>)}</div> : <p className="py-3 text-sm text-text-muted">No subcategories yet.</p>}</div>
          </article>)}
          {!categories.length && <p className="rounded-2xl bg-white p-10 text-center">No categories yet.</p>}
        </section>}
      </div>

      {productOpen && <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/55 p-0 backdrop-blur-sm sm:items-center sm:p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && (!productDirty || window.confirm("Discard unsaved changes?"))) setProductOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="product-form-title" className="max-h-[96vh] w-full max-w-4xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-h-[90vh] sm:rounded-3xl sm:p-8">
        <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne">Product details</p><h2 id="product-form-title" className="mt-1 text-2xl font-bold">{editingId ? "Edit product" : "Add product"}</h2></div><button aria-label="Close" onClick={() => { if (!productDirty || window.confirm("Discard unsaved changes?")) setProductOpen(false); }} className="rounded-full px-3 py-2 text-xl hover:bg-navy/5">×</button></div>
        <form onSubmit={saveProduct} className="mt-6 space-y-7">
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Product name *"><input className="form-input" required maxLength={160} value={productDraft.name} onChange={(event) => updateProduct("name", event.target.value)} /></Field><Field label="Product slug *"><input className="form-input" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={180} value={productDraft.slug} onChange={(event) => updateProduct("slug", event.target.value)} /><span className="mt-1 block text-xs text-text-muted">Appears in the product URL.</span></Field>
            <Field label="Main category *"><select required className="form-input" value={productDraft.categoryId} onChange={(event) => { const next = categories.find((item) => item.id === event.target.value); updateProduct("categoryId", event.target.value); updateProduct("subcategoryId", next?.subcategories[0]?.id ?? ""); }}><option value="">Choose category</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field><Field label="Subcategory *"><select required className="form-input" value={productDraft.subcategoryId} onChange={(event) => updateProduct("subcategoryId", event.target.value)}><option value="">Choose subcategory</option>{selectedCategory?.subcategories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>
          </div>
          <div className="grid gap-4"><Field label="Short description"><textarea className="form-input" rows={2} maxLength={500} value={productDraft.shortDescription} onChange={(event) => updateProduct("shortDescription", event.target.value)} /></Field><Field label="Full description"><textarea id="product-description" className="form-input" rows={7} value={productDraft.fullDescription} onChange={(event) => updateProduct("fullDescription", event.target.value)} /><MarkdownTools onInsert={(prefix, suffix) => insertMarkdown("product-description", prefix, suffix, (value) => updateProduct("fullDescription", value))} /><span className="text-xs text-text-muted">Basic Markdown formatting is supported: **bold**, *italic*, and lines beginning with - for lists.</span></Field></div>
          <div><h3 className="mb-3 text-sm font-bold">Technical information <span className="font-normal text-text-muted">(only completed fields appear publicly)</span></h3><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{([["chemicalName","Chemical name"],["casNumber","CAS number"],["molecularFormula","Molecular formula"],["hsCode","HS / HSN code"],["grade","Grade"],["purity","Purity / concentration"],["appearance","Physical appearance"],["moq","Minimum order quantity"],["exportAvailability","Export availability"]] as const).map(([key,label]) => <Field key={key} label={label}><input className="form-input" value={productDraft[key]} onChange={(event) => updateProduct(key, event.target.value)} /></Field>)}</div><div className="mt-4"><Field label="Specifications (one per line: Property: value)"><textarea className="form-input" rows={5} placeholder={'Molecular weight: 98.00 g/mol\nAppearance: White crystals'} value={productDraft.specifications} onChange={(event) => updateProduct("specifications", event.target.value)} /></Field></div></div>
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Applications (one per line)"><textarea className="form-input" rows={4} value={productDraft.applications} onChange={(event) => updateProduct("applications", event.target.value)} /></Field><Field label="Features and benefits (one per line)"><textarea className="form-input" rows={4} value={productDraft.features} onChange={(event) => updateProduct("features", event.target.value)} /></Field><Field label="Packaging options (one per line)"><textarea className="form-input" rows={3} value={productDraft.packaging} onChange={(event) => updateProduct("packaging", event.target.value)} /></Field><Field label="Publication status"><select className="form-input" value={productDraft.status} onChange={(event) => updateProduct("status", event.target.value)}><option value="draft">Draft</option><option value="published">Published</option></select></Field></div>
          <div><h3 className="mb-3 text-sm font-bold">Product images</h3>{imageManager(productDraft.images, (images) => updateProduct("images", images))}</div>
          <div><h3 className="mb-3 text-sm font-bold">Search engine details</h3><div className="grid gap-4 sm:grid-cols-2"><Field label="SEO title"><input className="form-input" maxLength={180} value={productDraft.seoTitle} onChange={(event) => updateProduct("seoTitle", event.target.value)} /></Field><Field label="SEO description"><textarea className="form-input" rows={3} maxLength={320} value={productDraft.seoDescription} onChange={(event) => updateProduct("seoDescription", event.target.value)} /></Field></div></div>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <div className="sticky bottom-0 flex flex-wrap justify-end gap-3 border-t border-navy/10 bg-white py-4"><button type="button" disabled={saving} onClick={() => { if (!productDirty || window.confirm("Discard unsaved changes?")) setProductOpen(false); }} className="rounded-xl border border-navy/10 px-5 py-3 text-sm font-semibold disabled:opacity-50">Cancel</button><button type="submit" disabled={uploading || saving} className="btn-primary disabled:opacity-50">{uploading ? "Uploading…" : saving ? "Saving…" : "Save product"}</button></div>
        </form>
      </section></div>}

      {categoryOpen && <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/55 p-0 backdrop-blur-sm sm:items-center sm:p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && (!categoryDirty || window.confirm("Discard unsaved changes?"))) setCategoryOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="category-form-title" className="max-h-[94vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-8">
        <div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne">Catalogue structure</p><h2 id="category-form-title" className="mt-1 text-2xl font-bold">{categoryDraft.id ? "Edit" : "Add"} {categoryType}</h2></div><button aria-label="Close" onClick={() => { if (!categoryDirty || window.confirm("Discard unsaved changes?")) setCategoryOpen(false); }} className="rounded-full px-3 py-2 text-xl hover:bg-navy/5">×</button></div>
        <form onSubmit={saveCategory} className="mt-6 space-y-4"><Field label={categoryType === "category" ? "Category name *" : "Subcategory name *"}><input required className="form-input" value={categoryDraft.name} onChange={(event) => { const name = event.target.value; setCategoryDraft((current) => ({ ...current, name, slug: current.slug === slugify(current.name) || !current.slug ? slugify(name) : current.slug })); setCategoryDirty(true); }} /></Field><Field label="URL slug *"><input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" className="form-input" value={categoryDraft.slug} onChange={(event) => { setCategoryDraft((current) => ({ ...current, slug: event.target.value })); setCategoryDirty(true); }} /></Field>
          {categoryType === "subcategory" && <Field label="Main category *"><select required className="form-input" value={categoryDraft.categoryId} onChange={(event) => { setCategoryDraft((current) => ({ ...current, categoryId: event.target.value })); setCategoryDirty(true); }}>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>}
          <Field label="Description"><textarea className="form-input" rows={3} value={categoryDraft.description} onChange={(event) => { setCategoryDraft((current) => ({ ...current, description: event.target.value })); setCategoryDirty(true); }} /></Field>
          {categoryType === "category" && <Field label="Applications (one per line)"><textarea className="form-input" rows={3} value={categoryDraft.applications} onChange={(event) => { setCategoryDraft((current) => ({ ...current, applications: event.target.value })); setCategoryDirty(true); }} /></Field>}
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Display order"><input type="number" min="0" className="form-input" value={categoryDraft.displayOrder} onChange={(event) => { setCategoryDraft((current) => ({ ...current, displayOrder: event.target.value })); setCategoryDirty(true); }} /></Field><Field label="Visibility"><select className="form-input" value={categoryDraft.status} onChange={(event) => { setCategoryDraft((current) => ({ ...current, status: event.target.value as CategoryDraft["status"] })); setCategoryDirty(true); }}><option value="published">Published</option><option value="hidden">Hidden</option></select></Field></div>
          <Field label="Category image URL (optional)"><input className="form-input" value={categoryDraft.image} onChange={(event) => { setCategoryDraft((current) => ({ ...current, image: event.target.value })); setCategoryDirty(true); }} /></Field>
          <label className="inline-flex cursor-pointer rounded-xl border border-navy/10 px-4 py-2.5 text-sm font-semibold">Upload image<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => upload(event, (images) => { if (images[0]) { setCategoryDraft((current) => ({ ...current, image: images[0].url })); setCategoryDirty(true); } })} /></label>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <div className="flex justify-end gap-3 border-t border-navy/10 pt-4"><button type="button" disabled={saving} onClick={() => { if (!categoryDirty || window.confirm("Discard unsaved changes?")) setCategoryOpen(false); }} className="rounded-xl border border-navy/10 px-5 py-3 text-sm font-semibold disabled:opacity-50">Cancel</button><button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">{saving ? "Saving…" : `Save ${categoryType}`}</button></div>
        </form>
      </section></div>}
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="block space-y-2 text-sm font-medium text-navy">{label}{children}</label>; }
function reorder<T,>(items: T[], from: number, to: number) { const next = [...items]; const [item] = next.splice(from, 1); next.splice(to, 0, item); return next; }
function MarkdownTools({ onInsert }: { onInsert: (prefix: string, suffix: string) => void }) { return <div className="my-2 flex gap-2"><button type="button" className="rounded-lg border border-navy/10 px-2.5 py-1 text-xs font-bold" onClick={() => onInsert("**", "**")}>Bold</button><button type="button" className="rounded-lg border border-navy/10 px-2.5 py-1 text-xs italic" onClick={() => onInsert("*", "*")}>Italic</button><button type="button" className="rounded-lg border border-navy/10 px-2.5 py-1 text-xs" onClick={() => onInsert("- ", "")}>List item</button></div>; }
function insertMarkdown(id: string, prefix: string, suffix: string, onChange: (value: string) => void) { const element = document.getElementById(id) as HTMLTextAreaElement | null; if (!element) return; const start = element.selectionStart; const end = element.selectionEnd; const value = element.value; element.setRangeText(`${prefix}${value.slice(start, end)}${suffix}`, start, end, "select"); onChange(element.value); element.focus(); }
