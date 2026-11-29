"use client";

import { COMPANY } from "@/lib/config";
import { ArrowRightIcon, ChevronDownIcon } from "@/components/Icons";

export default function Hero() {
  const handleScroll = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    document
      .getElementById(href.slice(1))
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-white to-silver-light"
    >
      {/* Decorative SVG Globe — positioned right on desktop, centered behind on mobile */}
      <div className="absolute inset-0 z-0 flex items-center justify-center lg:justify-end pointer-events-none">
        <svg
          className="w-[600px] h-[600px] sm:w-[700px] sm:h-[700px] lg:w-[800px] lg:h-[800px] lg:mr-[-5%] opacity-[0.12] sm:opacity-[0.18] lg:opacity-[0.25]"
          viewBox="0 0 800 800"
          fill="none"
          aria-hidden="true"
        >
          {/* Globe Outline */}
          <circle
            cx="400"
            cy="400"
            r="350"
            stroke="#0EA5E9"
            strokeWidth="2"
            strokeDasharray="4 8"
          />
          <circle
            cx="400"
            cy="400"
            r="340"
            stroke="#0EA5E9"
            strokeWidth="1"
            opacity="0.5"
          />

          {/* Latitude Lines */}
          <ellipse
            cx="400"
            cy="400"
            rx="350"
            ry="80"
            stroke="#0EA5E9"
            strokeWidth="1"
            fill="none"
            opacity="0.3"
          />
          <ellipse
            cx="400"
            cy="250"
            rx="315"
            ry="60"
            stroke="#0EA5E9"
            strokeWidth="1"
            fill="none"
            opacity="0.3"
          />
          <ellipse
            cx="400"
            cy="550"
            rx="315"
            ry="60"
            stroke="#0EA5E9"
            strokeWidth="1"
            fill="none"
            opacity="0.3"
          />
          <ellipse
            cx="400"
            cy="120"
            rx="210"
            ry="40"
            stroke="#0EA5E9"
            strokeWidth="1"
            fill="none"
            opacity="0.3"
          />
          <ellipse
            cx="400"
            cy="680"
            rx="210"
            ry="40"
            stroke="#0EA5E9"
            strokeWidth="1"
            fill="none"
            opacity="0.3"
          />

          {/* Longitude Lines */}
          <ellipse
            cx="400"
            cy="400"
            rx="80"
            ry="350"
            stroke="#0EA5E9"
            strokeWidth="1"
            fill="none"
            opacity="0.3"
          />
          <ellipse
            cx="400"
            cy="400"
            rx="180"
            ry="350"
            stroke="#0EA5E9"
            strokeWidth="1"
            fill="none"
            opacity="0.3"
          />
          <ellipse
            cx="400"
            cy="400"
            rx="270"
            ry="350"
            stroke="#0EA5E9"
            strokeWidth="1"
            fill="none"
            opacity="0.3"
          />

          <line
            x1="400"
            y1="50"
            x2="400"
            y2="750"
            stroke="#0EA5E9"
            strokeWidth="1"
            opacity="0.5"
          />
          <line
            x1="50"
            y1="400"
            x2="750"
            y2="400"
            stroke="#0EA5E9"
            strokeWidth="1"
            opacity="0.5"
          />

          {/* India location dot */}
          <circle cx="580" cy="350" r="8" fill="#C9A96E" className="origin-dot">
            <animate
              attributeName="r"
              values="6;10;6"
              dur="2s"
              repeatCount="indefinite"
            />
          </circle>
          <circle cx="580" cy="350" r="18" fill="none" stroke="#C9A96E" strokeWidth="1">
            <animate
              attributeName="r"
              values="12;22;12"
              dur="2s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0.4;0;0.4"
              dur="2s"
              repeatCount="indefinite"
            />
          </circle>

          {/* Animated Trade Routes */}
          <path
            d="M580,350 Q480,250 350,280"
            stroke="#C9A96E"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
            className="trade-route animate-draw-line"
          />
          <circle cx="350" cy="280" r="4" className="destination-dot" />

          <path
            d="M580,350 Q400,100 150,250"
            stroke="#C9A96E"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
            className="trade-route animate-draw-line"
            style={{ animationDelay: "0.5s" }}
          />
          <circle cx="150" cy="250" r="4" className="destination-dot" />

          <path
            d="M580,350 Q500,450 380,500"
            stroke="#C9A96E"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
            className="trade-route animate-draw-line"
            style={{ animationDelay: "1s" }}
          />
          <circle cx="380" cy="500" r="4" className="destination-dot" />

          <path
            d="M580,350 Q650,450 700,550"
            stroke="#C9A96E"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
            className="trade-route animate-draw-line"
            style={{ animationDelay: "1.5s" }}
          />
          <circle cx="700" cy="550" r="4" className="destination-dot" />
        </svg>
      </div>

      {/* Hero Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-32 sm:pt-36 pb-24 sm:pb-28 lg:pt-0 lg:pb-0">
        <div className="text-center lg:text-left lg:w-2/3">
          {/* Company label */}
          <div
            className="opacity-0 animate-fade-in-up"
            style={{ animationDelay: "0.1s", animationFillMode: "forwards" }}
          >
            <span className="inline-block text-[10px] sm:text-xs uppercase tracking-[0.2em] text-champagne font-semibold mb-4 sm:mb-6">
              {COMPANY.name}
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-[2.5rem] leading-[1.1] sm:text-5xl md:text-6xl lg:text-6xl xl:text-7xl font-bold tracking-tight text-navy mb-4 sm:mb-6">
            <div
              className="opacity-0 animate-fade-in-up"
              style={{
                animationDelay: "0.2s",
                animationFillMode: "forwards",
              }}
            >
              GLOBAL TRADE<span className="text-champagne">.</span>
            </div>
            <div
              className="opacity-0 animate-fade-in-up"
              style={{
                animationDelay: "0.35s",
                animationFillMode: "forwards",
              }}
            >
              INDIAN EXCELLENCE<span className="text-champagne">.</span>
            </div>
          </h1>

          {/* Subtitle */}
          <p
            className="opacity-0 animate-fade-in-up mt-4 sm:mt-6 max-w-xl mx-auto lg:mx-0 text-base sm:text-lg lg:text-xl text-text-secondary leading-relaxed"
            style={{ animationDelay: "0.45s", animationFillMode: "forwards" }}
          >
            {COMPANY.heroSubtitle}
          </p>

          {/* CTAs */}
          <div
            className="opacity-0 animate-fade-in-up mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4"
            style={{ animationDelay: "0.55s", animationFillMode: "forwards" }}
          >
            <a
              href="#rfq"
              onClick={(e) => handleScroll(e, "#rfq")}
              className="btn-primary w-full sm:w-auto text-center"
            >
              Request a Quote
            </a>
            <a
              href="#products"
              onClick={(e) => handleScroll(e, "#products")}
              className="btn-secondary w-full sm:w-auto flex items-center justify-center gap-2"
            >
              Explore Products
              <ArrowRightIcon size={18} />
            </a>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 sm:bottom-10 left-1/2 -translate-x-1/2 z-10 animate-bounce">
        <a
          href="#about"
          onClick={(e) => handleScroll(e, "#about")}
          aria-label="Scroll to learn more"
          className="text-navy/30 hover:text-champagne transition-colors"
        >
          <ChevronDownIcon size={28} />
        </a>
      </div>
    </section>
  );
}
