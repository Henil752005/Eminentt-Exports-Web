import Image from "next/image";
import Link from "next/link";
import type { CatalogueProduct } from "@/lib/server/catalogue";

export default function ProductCard({ product }: { product: CatalogueProduct }) {
  const href = `/products/${product.categorySlug}/${product.subcategorySlug}/${product.slug}`;
  const image = product.images[0];
  return <article className="group overflow-hidden rounded-2xl border border-navy/[0.07] bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_50px_rgba(10,22,40,0.1)]">
    <Link href={href} className="flex h-full flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-champagne">
      <div className="relative aspect-[16/10] overflow-hidden bg-navy/[0.04]">{image ? <Image src={image.url} alt={image.alt || product.name} fill sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" /> : <div className="flex h-full items-center justify-center text-sm text-text-muted">Product image available upon request</div>}</div>
      <div className="flex flex-1 flex-col p-5"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-champagne">{product.subcategoryName}</p><h3 className="mt-2 text-lg font-bold text-navy">{product.name}</h3>{product.shortDescription && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-text-secondary">{product.shortDescription}</p>}<span className="mt-auto flex items-center gap-2 pt-5 text-sm font-semibold text-navy group-hover:text-champagne">View product <span aria-hidden>→</span></span></div>
    </Link>
  </article>;
}
