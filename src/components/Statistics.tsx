"use client";

import React from "react";
import { STATS } from "@/lib/config";
import { useReveal, useCounter } from "@/lib/hooks";

interface StatProps {
  stat: {
    readonly value: string;
    readonly suffix?: string;
    readonly label: string;
  };
  index: number;
  visible: boolean;
}

function StatCard({ stat, index, visible }: StatProps) {
  const numValue = parseInt(stat.value, 10);
  const isNumber = !isNaN(numValue);
  const count = useCounter(isNumber ? numValue : 0, visible, 2000);
  const displayValue = isNumber ? count : stat.value;

  return (
    <div
      className={`text-center p-3 sm:p-4 transition-all duration-700 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <div className="flex items-baseline justify-center font-bold mb-1.5 sm:mb-2">
        <span className="text-3xl sm:text-4xl md:text-5xl text-navy tabular-nums">
          {displayValue}
        </span>
        {stat.suffix && (
          <span className="text-2xl sm:text-3xl md:text-4xl text-champagne ml-0.5">
            {stat.suffix}
          </span>
        )}
      </div>
      <p className="text-[11px] sm:text-xs md:text-sm text-text-secondary uppercase tracking-wider font-medium leading-tight">
        {stat.label}
      </p>
    </div>
  );
}

export default function Statistics() {
  const { ref: sectionRef, visible: sectionVisible } = useReveal(0.1);

  if (STATS.length === 0) return null;

  return (
    <section className="py-14 sm:py-18 md:py-24" ref={sectionRef}>
      <div className="container-premium">
        <div className="glass-section p-2 sm:p-3">
        <div
          className={`glass-card-static p-6 sm:p-8 md:p-12 rounded-2xl sm:rounded-3xl transition-all duration-700 ${
            sectionVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-6"
          }`}
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
            {STATS.map((stat, index) => (
              <StatCard
                key={stat.label}
                stat={stat}
                index={index}
                visible={sectionVisible}
              />
            ))}
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
