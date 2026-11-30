"use client";

import Link from "next/link";
import { ArrowRightIcon } from "@/components/Icons";
import { useReveal } from "@/lib/hooks";

export default function Quality() {
  const { ref, visible } = useReveal();

  return (
    <section id="quality" className="bg-white py-20 sm:py-24 md:py-32">
      <div className="container-premium">
        <div
          ref={ref}
          className={`glass-section px-6 py-10 text-center transition-all duration-700 sm:px-10 sm:py-14 md:px-14 ${visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne">Product information</p>
          <h2 className="mt-3 text-3xl font-bold text-navy sm:text-4xl md:text-5xl">
            Quality &amp; Documentation
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
            Request the specifications and supporting documents available for a specific product and destination.
          </p>
          <Link href="#rfq" className="btn-primary mt-7 inline-flex items-center gap-2">
            Ask about a product <ArrowRightIcon size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
