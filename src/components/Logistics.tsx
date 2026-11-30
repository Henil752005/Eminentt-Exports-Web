"use client";

import { useReveal } from "@/lib/hooks";
import {
  ShipIcon,
  GlobeIcon,
  FileTextIcon,
  MapPinIcon,
} from "@/components/Icons";

const LOGISTICS_CARDS = [
  {
    icon: MapPinIcon,
    label: "Origin",
    value: "India",
    sublabel: "Indian supply origin",
  },
  {
    icon: ShipIcon,
    label: "Mode",
    value: "Sea / Air",
    sublabel: "Flexible freight options",
  },
  {
    icon: FileTextIcon,
    label: "Documentation",
    value: "Export Documentation",
    sublabel: "Requirements confirmed per enquiry",
  },
  {
    icon: GlobeIcon,
    label: "Destination",
    value: "By Destination",
    sublabel: "Availability confirmed per enquiry",
  },
] as const;

export default function Logistics() {
  const { ref: headerRef, visible: headerVisible } = useReveal();
  const { ref: cardsRef, visible: cardsVisible } = useReveal();

  return (
    <section id="logistics" className="section-gradient-navy py-20 sm:py-24 md:py-32">
      <div className="container-premium">
        <div className="glass-section-dark p-8 sm:p-10 md:p-14">
        {/* Header */}
        <div
          ref={headerRef}
          className={`text-center mb-16 transition-all duration-700 ${headerVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6">
            Global Logistics<span className="text-champagne">.</span>{" "}
            Seamlessly Coordinated<span className="text-champagne">.</span>
          </h2>
          <div className="w-24 h-1 bg-champagne mx-auto rounded-full" />
        </div>

        {/* Container Ship SVG Illustration */}
        <div className="w-full max-w-4xl mx-auto mb-16 flex justify-center opacity-70">
          <svg
            viewBox="0 0 800 180"
            className="w-full h-auto"
            aria-hidden="true"
          >
            {/* Water */}
            <path
              d="M 0,155 Q 100,175 200,155 T 400,155 T 600,155 T 800,155 L 800,180 L 0,180 Z"
              fill="rgba(14,165,233,0.08)"
            >
              <animate
                attributeName="d"
                values="M 0,155 Q 100,175 200,155 T 400,155 T 600,155 T 800,155 L 800,180 L 0,180 Z;M 0,155 Q 100,135 200,155 T 400,155 T 600,155 T 800,155 L 800,180 L 0,180 Z;M 0,155 Q 100,175 200,155 T 400,155 T 600,155 T 800,155 L 800,180 L 0,180 Z"
                dur="5s"
                repeatCount="indefinite"
              />
            </path>

            {/* Ship hull */}
            <path
              d="M 120,140 L 680,140 L 650,158 L 150,158 Z"
              fill="#1C2B3A"
            />
            {/* Hull line */}
            <line
              x1="140"
              y1="150"
              x2="660"
              y2="150"
              stroke="#C9A96E"
              strokeWidth="1"
              opacity="0.4"
            />

            {/* Bridge/superstructure */}
            <rect x="140" y="80" width="80" height="60" rx="2" fill="#2D3F50" />
            <rect
              x="150"
              y="88"
              width="24"
              height="16"
              rx="1"
              fill="rgba(14,165,233,0.2)"
            />
            <rect
              x="180"
              y="88"
              width="24"
              height="16"
              rx="1"
              fill="rgba(14,165,233,0.15)"
            />
            {/* Mast */}
            <line
              x1="180"
              y1="50"
              x2="180"
              y2="80"
              stroke="#4A5568"
              strokeWidth="2"
            />

            {/* Containers row 1 */}
            <rect
              x="240"
              y="100"
              width="55"
              height="40"
              rx="1"
              fill="rgba(14,165,233,0.35)"
            />
            <rect
              x="300"
              y="100"
              width="55"
              height="40"
              rx="1"
              fill="rgba(201,169,110,0.35)"
            />
            <rect
              x="360"
              y="100"
              width="55"
              height="40"
              rx="1"
              fill="rgba(14,165,233,0.25)"
            />
            <rect
              x="420"
              y="100"
              width="55"
              height="40"
              rx="1"
              fill="rgba(201,169,110,0.25)"
            />
            <rect
              x="480"
              y="100"
              width="55"
              height="40"
              rx="1"
              fill="rgba(232,236,240,0.3)"
            />
            <rect
              x="540"
              y="100"
              width="55"
              height="40"
              rx="1"
              fill="rgba(14,165,233,0.3)"
            />

            {/* Containers row 2 (stacked) */}
            <rect
              x="300"
              y="58"
              width="55"
              height="40"
              rx="1"
              fill="rgba(232,236,240,0.25)"
            />
            <rect
              x="360"
              y="58"
              width="55"
              height="40"
              rx="1"
              fill="rgba(201,169,110,0.3)"
            />
            <rect
              x="420"
              y="58"
              width="55"
              height="40"
              rx="1"
              fill="rgba(14,165,233,0.2)"
            />
            <rect
              x="480"
              y="58"
              width="55"
              height="40"
              rx="1"
              fill="rgba(201,169,110,0.2)"
            />

            {/* Wave lines */}
            <path
              d="M 0,165 Q 50,175 100,165 T 200,165 T 300,165 T 400,165 T 500,165 T 600,165 T 700,165 T 800,165"
              fill="none"
              stroke="#0EA5E9"
              strokeWidth="1.5"
              opacity="0.2"
            >
              <animate
                attributeName="d"
                values="M 0,165 Q 50,175 100,165 T 200,165 T 300,165 T 400,165 T 500,165 T 600,165 T 700,165 T 800,165;M 0,165 Q 50,155 100,165 T 200,165 T 300,165 T 400,165 T 500,165 T 600,165 T 700,165 T 800,165;M 0,165 Q 50,175 100,165 T 200,165 T 300,165 T 400,165 T 500,165 T 600,165 T 700,165 T 800,165"
                dur="4s"
                repeatCount="indefinite"
              />
            </path>
          </svg>
        </div>

        {/* Info Cards */}
        <div
          ref={cardsRef}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-5xl mx-auto"
        >
          {LOGISTICS_CARDS.map((card, index) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className={`glass-dark rounded-2xl p-6 text-center transition-all duration-700 ${
                  cardsVisible
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-6"
                }`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <div className="flex justify-center mb-4">
                  <Icon size={28} className="text-champagne" />
                </div>
                <p className="text-xs uppercase tracking-wider text-white/40 mb-1">
                  {card.label}
                </p>
                <p className="text-lg font-semibold text-white mb-1">
                  {card.value}
                </p>
                <p className="text-xs text-white/40">{card.sublabel}</p>
              </div>
            );
          })}
        </div>
        </div>
      </div>
    </section>
  );
}
