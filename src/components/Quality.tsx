"use client";

import { CERTIFICATIONS, DOWNLOADS } from "@/lib/config";
import { useReveal } from "@/lib/hooks";
import { CheckCircleIcon, DownloadIcon } from "@/components/Icons";

export default function Quality() {
  const { ref: headerRef, visible: headerVisible } = useReveal();
  const { ref: gridRef, visible: gridVisible } = useReveal();

  return (
    <section id="quality" className="py-20 sm:py-24 md:py-32 bg-white">
      <div className="container-premium">
        <div className="glass-section p-8 sm:p-10 md:p-14">
        <div
          ref={headerRef}
          className={`flex flex-col items-center text-center mb-12 sm:mb-16 md:mb-20 transition-all duration-700 ${
            headerVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-8"
          }`}
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-navy mb-4">
            Quality You Can Trust<span className="text-champagne">.</span>
          </h2>
          <p className="text-text-secondary max-w-2xl mb-6 sm:mb-8 text-sm sm:text-base px-4 sm:px-0">
            We are committed to delivering excellence. Our stringent quality
            control measures ensure every product meets global standards.
          </p>
          <div className="w-24 h-1 bg-champagne rounded-full" />
        </div>

        <div
          ref={gridRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-12 sm:mb-16"
        >
          {CERTIFICATIONS.map((cert, index) => (
            <div
              key={cert.title}
              className={`glass-card p-5 sm:p-6 md:p-8 flex flex-col transition-all duration-700 ${
                gridVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-8"
              }`}
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              <CheckCircleIcon className="text-champagne mb-5" size={32} />
              <h3 className="font-semibold text-lg text-navy mb-3">
                {cert.title}
              </h3>
              <p className="text-sm text-text-secondary flex-grow mb-4">
                {cert.description}
              </p>
              <span className="italic text-xs text-text-muted mt-auto pt-4 border-t border-navy/5">
                {cert.placeholder}
              </span>
            </div>
          ))}
        </div>

        <div className="flex justify-center">
          <a
            href={DOWNLOADS.productCataloguePdf}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary inline-flex items-center gap-2"
          >
            <DownloadIcon size={18} />
            Download Product Catalogue
          </a>
        </div>
        </div>
      </div>
    </section>
  );
}
