"use client";

import { WHY_CHOOSE_US } from "@/lib/config";
import { useReveal } from "@/lib/hooks";
import { DynamicIcon } from "@/components/Icons";

export default function WhyUs() {
  const { ref: headerRef, visible: headerVisible } = useReveal();
  const { ref: gridRef, visible: gridVisible } = useReveal();

  return (
    <section id="whyus" className="py-20 sm:py-24 md:py-32 bg-white">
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
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-navy mb-4 sm:mb-6">
            Why Global Buyers Choose Us
          </h2>
          <div className="w-24 h-1 bg-champagne rounded-full" />
        </div>

        <div
          ref={gridRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 md:gap-8"
        >
          {WHY_CHOOSE_US.map((item, index) => (
            <div
              key={item.title}
              className={`glass-card group p-8 flex flex-col items-start transition-all duration-700 ${
                gridVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-8"
              }`}
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              <div className="w-14 h-14 bg-navy/5 rounded-2xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                <DynamicIcon
                  name={item.icon}
                  className="text-champagne transition-transform duration-200 group-hover:-translate-y-0.5"
                  size={28}
                />
              </div>
              <h3 className="font-semibold text-lg text-navy mt-4 mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}
