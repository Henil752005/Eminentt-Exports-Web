"use client";

import { EXPORT_PROCESS } from "@/lib/config";
import { useReveal } from "@/lib/hooks";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

export default function ExportProcess() {
  const { ref: headerRef, visible: headerVisible } = useReveal();
  const { ref: processRef, visible: processVisible } = useReveal();
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: processRef,
    offset: ["start 75%", "end 40%"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 28, mass: 0.45 });

  return (
    <section id="process" className="py-20 sm:py-24 md:py-32 section-gradient-navy">
      <div className="container-premium">
        <div className="glass-section-dark p-8 sm:p-10 md:p-14">
        {/* Header */}
        <div
          ref={headerRef}
          className={`flex flex-col items-center text-center mb-16 md:mb-20 transition-all duration-700 ${headerVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
            From Source to Destination
          </h2>
          <p className="text-white/70 max-w-2xl mb-8 text-lg">
            Our seamless export process ensures your products arrive safely,
            efficiently, and on time.
          </p>
          <div className="w-24 h-1 bg-champagne rounded-full" />
        </div>

        {/* Timeline */}
        <div ref={processRef} className="relative max-w-5xl mx-auto">
          {/* Desktop: 3-column grid, 2 rows */}
          <div className="hidden md:block">
            <div className="relative mb-8 flex items-center justify-between px-2" aria-hidden="true">
              <div className="absolute left-2 right-2 top-1/2 h-px bg-white/15" />
              <motion.div className="absolute left-2 right-2 top-1/2 h-px origin-left bg-champagne" style={{ scaleX: reduceMotion ? 1 : progress }} />
              {EXPORT_PROCESS.map((step) => (
                <span key={step.step} className="relative h-2.5 w-2.5 rounded-full border border-champagne/70 bg-navy" />
              ))}
            </div>

            <div className="grid grid-cols-3 gap-6 lg:gap-8">
              {EXPORT_PROCESS.map((step, index) => (
                <div
                  key={step.step}
                  className={`relative glass-dark rounded-2xl p-6 transition-all duration-700 ${
                    processVisible
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-8"
                  }`}
                  style={{ transitionDelay: `${index * 120}ms` }}
                >
                  {/* Step number */}
                  <div className="flex items-center gap-4 mb-4">
                    <span className="text-champagne font-bold text-3xl tabular-nums">
                      {step.step}
                    </span>
                    {/* Connector line */}
                    <div className="flex-1 h-px bg-gradient-to-r from-champagne/40 to-transparent" />
                  </div>
                  <h3 className="font-semibold text-white text-lg mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-white/60 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile: Vertical timeline */}
          <div className="md:hidden relative">
            {/* Timeline line */}
            <div className="absolute left-8 top-4 bottom-4 w-px bg-white/15" aria-hidden="true">
              <motion.div className="h-full w-full origin-top bg-champagne" style={{ scaleY: reduceMotion ? 1 : progress }} />
            </div>

            <div className="space-y-6">
              {EXPORT_PROCESS.map((step, index) => (
                <div
                  key={step.step}
                  className={`relative flex items-start gap-5 pl-4 transition-all duration-700 ${
                    processVisible
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-4"
                  }`}
                  style={{ transitionDelay: `${index * 100}ms` }}
                >
                  {/* Dot on timeline */}
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-navy border-2 border-champagne/50 flex items-center justify-center z-10">
                    <span className="text-champagne text-xs font-bold">
                      {step.step}
                    </span>
                  </div>

                  {/* Card */}
                  <div className="glass-dark rounded-xl p-5 flex-1">
                    <h3 className="font-semibold text-white text-base mb-1">
                      {step.title}
                    </h3>
                    <p className="text-sm text-white/60 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
