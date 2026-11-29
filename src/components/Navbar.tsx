"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { NAV_LINKS, COMPANY } from "@/lib/config";
import { useScrollY } from "@/lib/hooks";
import { MenuIcon, XIcon } from "@/components/Icons";

export default function Navbar() {
  const scrollY = useScrollY();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isScrolled = scrollY > 50;

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMobileMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isMobileMenuOpen]);

  // Close menu on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    setIsMobileMenuOpen(false);
    const target = new URL(href, window.location.origin);
    if (target.pathname === window.location.pathname && target.pathname === "/" && target.hash) {
      e.preventDefault();
      // Small delay so mobile menu closes before scrolling
      setTimeout(() => {
        document
          .getElementById(target.hash.slice(1))
          ?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  };

  return (
    <header
      className={`fixed top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 z-50 rounded-2xl transition-all duration-300 ${
        isMobileMenuOpen
          ? "bg-white shadow-lg border border-white/40"
          : isScrolled
            ? "bg-white/90 shadow-lg border border-white/40 backdrop-blur-xl"
            : "bg-white/70 shadow-sm border border-white/20 backdrop-blur-md"
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16 lg:h-[72px]">
          {/* Brand */}
          <Link
            href="/"
            onClick={(e) => handleNavClick(e, "/")}
            className="flex-shrink-0 font-bold text-base sm:text-lg lg:text-xl tracking-wide text-navy hover:text-champagne transition-colors"
          >
            {COMPANY.shortName}
          </Link>

          {/* Desktop Nav — only shows at lg (1024px+) to fit all 7 links + CTA */}
          <nav className="hidden lg:flex items-center space-x-6 xl:space-x-8">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="nav-link text-sm font-medium text-graphite hover:text-champagne transition-colors whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* CTA — desktop only */}
          <div className="hidden lg:flex items-center">
            <Link
              href="/#rfq"
              onClick={(e) => handleNavClick(e, "/#rfq")}
              className="btn-primary text-sm"
            >
              Request a Quote
            </Link>
          </div>

          {/* Mobile/Tablet menu button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            className="lg:hidden inline-flex items-center justify-center p-2 rounded-xl text-graphite hover:text-champagne hover:bg-navy/5 focus:outline-none transition-colors"
            aria-expanded={isMobileMenuOpen}
            aria-label="Open navigation menu"
          >
            <MenuIcon size={24} />
          </button>
        </div>
      </div>

      {/* Mobile/Tablet Menu Overlay */}
      <div
        className={`fixed inset-0 z-[60] bg-white/95 backdrop-blur-2xl flex flex-col transition-all duration-300 ${
          isMobileMenuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!isMobileMenuOpen}
        inert={!isMobileMenuOpen}
      >
        {/* Menu header */}
        <div className="flex items-center justify-between px-6 pt-6">
          <Link href="/" onClick={(e) => handleNavClick(e, "/")} className="font-bold text-lg text-navy">
            {COMPANY.shortName}
          </Link>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-2 rounded-xl text-graphite hover:text-champagne hover:bg-navy/5 focus:outline-none transition-colors"
            aria-label="Close navigation menu"
          >
            <XIcon size={28} />
          </button>
        </div>

        {/* Menu links */}
        <div className="flex-1 flex flex-col items-center justify-center space-y-6 sm:space-y-7 px-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="nav-link text-2xl sm:text-3xl font-bold text-navy hover:text-champagne transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/#rfq"
            onClick={(e) => handleNavClick(e, "/#rfq")}
            className="btn-primary mt-6 text-base px-8 py-3.5"
          >
            Request a Quote
          </Link>
        </div>
      </div>
    </header>
  );
}
