"use client";

import { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useInView,
} from "framer-motion";
import { GLOBAL_DESTINATIONS, INDIA_COORDS } from "@/lib/config";
import { useReveal } from "@/lib/hooks";
import { WORLD_MAP_PATH } from "./worldMapPath";

function toXY(lat: number, lng: number) {
  return {
    x: (lng + 180) * (1000 / 360),
    y: (90 - lat) * (500 / 180),
  };
}

export default function GlobalPresence() {
  const [activeDestination, setActiveDestination] = useState<string | null>(null);
  const { ref, visible } = useReveal(0.08);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInView = useInView(mapRef, { amount: 0.08, once: false });
  const reduceMotion = useReducedMotion();
  const india = toXY(INDIA_COORDS.lat, INDIA_COORDS.lng);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const mapX = useSpring(pointerX, { stiffness: 70, damping: 22, mass: 0.8 });
  const mapY = useSpring(pointerY, { stiffness: 70, damping: 22, mass: 0.8 });

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - bounds.left) / bounds.width - 0.5) * -9);
    pointerY.set(((event.clientY - bounds.top) / bounds.height - 0.5) * -6);
  };

  const resetParallax = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <section id="global" ref={ref} className="relative overflow-hidden bg-background py-16 sm:py-20 md:py-28">
      <div className="container-premium">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 22 }}
          animate={visible ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 text-center sm:mb-8"
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-champagne">Trade corridors</p>
          <h2 className="text-3xl font-bold leading-tight text-navy sm:text-4xl md:text-5xl">
            Rooted in India. Ready for the world<span className="text-champagne">.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
            Illustrative routes from India. Destination availability is confirmed for each enquiry.
          </p>
        </motion.div>

        <motion.div
          ref={mapRef}
          initial={reduceMotion ? false : { opacity: 0, scale: 0.985 }}
          animate={visible ? { opacity: 1, scale: 1 } : undefined}
          transition={{ duration: 1.1, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetParallax}
          className="relative mx-auto w-full max-w-[1440px]"
          aria-label="Animated global export routes from India"
        >
          {/* Ambient light stays outside the map silhouette so the map has no frame. */}
          <div aria-hidden="true" className="pointer-events-none absolute left-[47%] top-[54%] h-[24rem] w-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-champagne/[0.09] blur-[100px] sm:h-[34rem] sm:w-[34rem]" />
          <div aria-hidden="true" className="pointer-events-none absolute left-[74%] top-[44%] h-[20rem] w-[20rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-400/[0.06] blur-[90px]" />

          <motion.div style={{ x: reduceMotion ? 0 : mapX, y: reduceMotion ? 0 : mapY }} className="relative">
            <svg
              viewBox="0 0 1000 500"
              className="relative z-10 block h-auto w-full overflow-visible"
              role="img"
              aria-label="World map with softly animated export routes originating in India"
            >
              <defs>
                <linearGradient id="map-land-glass" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--silver-light)" stopOpacity=".94" />
                  <stop offset="55%" stopColor="var(--silver)" stopOpacity=".76" />
                  <stop offset="100%" stopColor="var(--teal)" stopOpacity=".20" />
                </linearGradient>
                <linearGradient id="map-route-glass" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="var(--champagne)" stopOpacity=".78" />
                  <stop offset="100%" stopColor="var(--teal)" stopOpacity=".62" />
                </linearGradient>
                <radialGradient id="india-aura">
                  <stop offset="0%" stopColor="var(--champagne)" stopOpacity=".24" />
                  <stop offset="38%" stopColor="var(--champagne)" stopOpacity=".09" />
                  <stop offset="100%" stopColor="var(--champagne)" stopOpacity="0" />
                </radialGradient>
                <filter id="map-land-shadow" x="-8%" y="-12%" width="116%" height="124%">
                  <feDropShadow dx="0" dy="8" stdDeviation="9" floodColor="var(--navy)" floodOpacity=".10" />
                </filter>
                <filter id="route-soft-glow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="2.2" result="blur" />
                  <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>

              <motion.g style={{ transformOrigin: "center" }}>
                <path
                  d={WORLD_MAP_PATH}
                  fill="url(#map-land-glass)"
                  stroke="rgba(14,165,233,.20)"
                  strokeWidth=".9"
                  strokeLinejoin="round"
                  filter="url(#map-land-shadow)"
                  style={{ backdropFilter: "blur(1px)" }}
                />

                <circle cx={india.x} cy={india.y} r="128" fill="url(#india-aura)" />

                {GLOBAL_DESTINATIONS.map((destination, index) => {
                  const target = toXY(destination.lat, destination.lng);
                  const dx = target.x - india.x;
                  const dy = target.y - india.y;
                  const curve = Math.min(Math.abs(dx) * 0.22, 76);
                  const pathD = `M ${india.x} ${india.y} Q ${india.x + dx * 0.48} ${india.y + dy * 0.48 - curve} ${target.x} ${target.y}`;
                  const active = activeDestination === destination.name;
                  const duration = 5.2 + (index % 4) * 0.6;
                  const startDelay = index * 0.28;

                  return (
                    <g
                      key={destination.name}
                      role="button"
                      tabIndex={0}
                      aria-label={`Export destination: ${destination.name}`}
                      onFocus={() => setActiveDestination(destination.name)}
                      onBlur={() => setActiveDestination(null)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setActiveDestination(active ? null : destination.name);
                        }
                      }}
                      onMouseEnter={() => setActiveDestination(destination.name)}
                      onMouseLeave={() => setActiveDestination(null)}
                      onClick={() => setActiveDestination(active ? null : destination.name)}
                      className={`cursor-pointer outline-none ${index >= 5 ? "map-route-secondary" : ""}`}
                    >
                      <motion.path
                        d={pathD}
                        fill="none"
                        stroke="url(#map-route-glass)"
                        strokeWidth={active ? 2.1 : 1.35}
                        strokeLinecap="round"
                        filter="url(#route-soft-glow)"
                        initial={reduceMotion ? { pathLength: 1, opacity: 0.28 } : { pathLength: 0, opacity: 0 }}
                        animate={visible ? { pathLength: 1, opacity: active ? 0.82 : 0.38 } : { pathLength: 0, opacity: 0 }}
                        transition={reduceMotion ? { duration: 0 } : { pathLength: { duration: 1.25, delay: 0.5 + startDelay, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.35 } }}
                      />

                      {!reduceMotion && mapInView && (
                        <circle r="2.7" fill="#fffaf0" filter="url(#route-soft-glow)" pointerEvents="none">
                          <animateMotion path={pathD} dur={`${duration}s`} begin={`${1.8 + startDelay}s`} repeatCount="indefinite" />
                        </circle>
                      )}

                      {!reduceMotion && mapInView && (
                        <motion.circle
                          cx={target.x}
                          cy={target.y}
                          fill="none"
                          stroke="var(--teal)"
                          strokeWidth="1.1"
                          initial={{ r: 4, opacity: 0.5 }}
                          animate={visible ? { r: [4, 11, 4], opacity: [0.42, 0, 0.42] } : { r: 4, opacity: 0 }}
                          transition={{ duration: 3.4, delay: startDelay, repeat: Infinity, ease: "easeInOut" }}
                          pointerEvents="none"
                        />
                      )}

                      <motion.circle
                        cx={target.x}
                        cy={target.y}
                        r={active ? 5.7 : 4.4}
                        fill={active ? "var(--champagne)" : "var(--teal)"}
                        stroke="rgba(255,255,255,.9)"
                        strokeWidth="1.5"
                        animate={!reduceMotion && mapInView ? { opacity: [0.78, 1, 0.78] } : undefined}
                        transition={{ duration: 3, delay: startDelay, repeat: Infinity, ease: "easeInOut" }}
                        pointerEvents="none"
                      />
                      <circle cx={target.x} cy={target.y} r="15" fill="transparent" />
                    </g>
                  );
                })}

                {!reduceMotion && mapInView && (
                  <motion.circle
                    cx={india.x}
                    cy={india.y}
                    r="25"
                    fill="none"
                    stroke="var(--champagne)"
                    strokeWidth="1.2"
                    initial={{ r: 14, opacity: 0.5 }}
                  animate={visible ? { r: [14, 34, 14], opacity: [0.5, 0, 0.5] } : { r: 14, opacity: 0 }}
                    transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
                    pointerEvents="none"
                  />
                )}
                <circle cx={india.x} cy={india.y} r="12" fill="var(--champagne)" fillOpacity=".16" />
                <motion.circle
                  cx={india.x}
                  cy={india.y}
                  r="7"
                  fill="var(--champagne)"
                  stroke="white"
                  strokeWidth="2.2"
                  animate={!reduceMotion && mapInView ? { r: [6.5, 8, 6.5] } : undefined}
                  transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                />
              </motion.g>
            </svg>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
