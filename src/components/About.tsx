"use client";

import React from "react";
import { COMPANY, ABOUT_CARDS, DOWNLOADS } from "@/lib/config";
import { useReveal } from "@/lib/hooks";
import { DynamicIcon, DownloadIcon } from "@/components/Icons";

export default function About() {
  const { ref, visible } = useReveal(0.15);

  return (
    <section id="about" className="section-gradient-light py-20 sm:py-24 md:py-32" ref={ref}>
      <div className="container-premium">
        <div className="glass-section p-8 sm:p-10 md:p-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          {/* Left Side: Editorial Text */}
          <div
            className={`transition-all duration-700 ${
              visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-navy mb-4 sm:mb-6">
              Built for Global Trade<span className="text-champagne">.</span>
            </h2>
            <div className="w-20 h-0.5 bg-champagne mb-6 sm:mb-8" />

            <div className="space-y-4 sm:space-y-6 text-base sm:text-lg text-text-secondary leading-relaxed mb-8 sm:mb-10">
              <p>
                {COMPANY.name} connects international buyers with reliable
                Indian sources for premium chemicals and industrial raw
                materials. We bridge the gap between global demand and domestic
                manufacturing excellence.
              </p>
              <p>
                With a deep understanding of international trade, our focus is on
                ensuring reliable sourcing, uncompromised quality, efficient
                logistics, and flawless documentation. We don&apos;t just supply
                products — we build enduring relationships based on trust,
                transparency, and mutual growth.
              </p>
              <p>
                Our rigorous quality control and robust supply chain networks
                guarantee that you receive exactly what you need, when you need
                it, anywhere in the world.
              </p>
            </div>

            <a
              href={DOWNLOADS.companyProfilePdf}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary inline-flex items-center gap-2"
            >
              <DownloadIcon size={18} />
              <span>Download Company Profile</span>
            </a>
          </div>

          {/* Right Side: Glass feature cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {ABOUT_CARDS.map((card, index) => (
              <div
                key={card.title}
                className={`glass-card p-5 sm:p-6 transition-all duration-700 ${
                  visible
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-8"
                }`}
                style={{ transitionDelay: `${(index + 2) * 150}ms` }}
              >
                <div className="mb-3 sm:mb-4">
                  <DynamicIcon
                    name={card.icon}
                    size={28}
                    className="text-champagne"
                  />
                </div>
                <h3 className="font-semibold text-navy text-base sm:text-lg mb-2 sm:mb-3">
                  {card.title}
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {card.description}
                </p>
              </div>
            ))}
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}

