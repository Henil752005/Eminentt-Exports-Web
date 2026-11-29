"use client";

import Image from "next/image";
import { useState } from "react";
import type { CatalogueImage } from "@/lib/server/catalogue";

export default function ProductGallery({ images, productName }: { images: CatalogueImage[]; productName: string }) {
  const [selected, setSelected] = useState(0);
  if (!images.length) return <div className="flex aspect-[4/3] items-center justify-center rounded-3xl bg-navy/[0.04] text-sm text-text-muted">Product image available upon request</div>;
  const image = images[selected];
  return <div><div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-navy/[0.04]"><Image src={image.url} alt={image.alt || productName} fill priority sizes="(max-width: 767px) 100vw, 50vw" className="object-cover" />{image.caption && <p className="absolute inset-x-0 bottom-0 bg-navy/55 px-4 py-3 text-sm text-white">{image.caption}</p>}</div>{images.length > 1 && <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6">{images.map((item,index) => <button key={`${item.url}-${index}`} aria-label={`View image ${index+1}`} aria-pressed={selected===index} onClick={()=>setSelected(index)} className={`relative aspect-square overflow-hidden rounded-xl bg-navy/[0.04] ${selected===index ? "ring-2 ring-champagne ring-offset-2" : "opacity-70 hover:opacity-100"}`}><Image src={item.url} alt={item.alt || `${productName}, image ${index+1}`} fill sizes="100px" className="object-cover" /></button>)}</div>}</div>;
}
