"use client";

import { INDUSTRIES } from "@/lib/config";
import { useReveal } from "@/lib/hooks";
import { DynamicIcon } from "@/components/Icons";

export default function Industries() {
  const { ref: headerRef, visible: headerVisible } = useReveal();
  const { ref: gridRef, visible: gridVisible } = useReveal();

  return (
    <section id="industries" className="bg-white py-20 sm:py-24 md:py-32">
      <div className="container-premium">
        <div className="glass-section p-8 sm:p-10 md:p-14">
        <div
          ref={headerRef}
          className={`text-center mb-16 transition-all duration-700 ${headerVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-navy mb-6">
            Industries We Serve
          </h2>
          <div className="w-24 h-1 bg-champagne mx-auto rounded-full mb-6" />
          <p className="text-text-secondary max-w-2xl mx-auto">
            Supplying essential chemicals and raw materials across diverse
            industrial sectors worldwide.
          </p>
        </div>

        <div
          ref={gridRef}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5 md:gap-6"
        >
          {INDUSTRIES.map((industry, index) => (
            <div
              key={industry.name}
              className={`glass-card group p-6 text-center flex flex-col items-center justify-center min-h-[160px] transition-all duration-700 ${
                gridVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-8"
              }`}
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              <div className="w-14 h-14 rounded-2xl bg-navy/5 flex items-center justify-center mb-3 transition-transform duration-200 group-hover:scale-105">
                <DynamicIcon
                  name={industry.icon}
                  size={28}
                  className="text-champagne transition-transform duration-200 group-hover:-translate-y-0.5"
                />
              </div>
              <h3 className="font-semibold text-navy text-sm">{industry.name}</h3>
              <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                {industry.description}
              </p>
            </div>
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}
