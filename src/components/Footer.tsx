"use client";

import { COMPANY, CONTACT } from "@/lib/config";
import { ArrowRightIcon, ArrowUpRightIcon, MailIcon, PhoneIcon, WhatsAppIcon } from "@/components/Icons";

const isRealPhone = !/x|your|000/i.test(CONTACT.phone);
const isRealWhatsApp = !/x|your|000/i.test(CONTACT.whatsapp);

const linkColumns = [
  {
    title: "Company",
    links: [
      { label: "About us", href: "#about" },
      { label: "Why Eminentt", href: "#whyus" },
      { label: "Quality", href: "#quality" },
      { label: "Our process", href: "#process" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Products", href: "#products" },
      { label: "Industries", href: "#industries" },
      { label: "Global presence", href: "#global" },
      { label: "Logistics", href: "#logistics" },
    ],
  },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const handleAnchorClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith("#")) return;
    event.preventDefault();
    document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="relative isolate overflow-hidden bg-[#071321] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-52 -z-10 h-[28rem] w-[28rem] rounded-full bg-[#c9a96e]/10 blur-[100px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-64 -left-32 -z-10 h-[28rem] w-[28rem] rounded-full bg-sky-500/[0.08] blur-[110px]" />

      <div className="container-premium pt-14 sm:pt-20 md:pt-24">
        <div className="relative mb-14 overflow-hidden rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-[#182b40] via-[#122237] to-[#1a2d3f] p-6 sm:mb-16 sm:rounded-[2rem] sm:p-10 md:flex md:items-center md:justify-between md:gap-10 md:p-12">
          <div aria-hidden="true" className="absolute -right-10 -top-24 h-64 w-64 rounded-full border border-white/[0.07] sm:right-20 sm:top-1/2 sm:-translate-y-1/2" />
          <div aria-hidden="true" className="absolute -right-1 -top-16 h-48 w-48 rounded-full border border-champagne/15 sm:right-32 sm:top-1/2 sm:-translate-y-1/2" />
          <div className="relative max-w-2xl">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-champagne">Let’s make trade move</p>
            <h2 className="text-2xl font-semibold leading-tight text-white sm:text-3xl md:text-4xl">Looking for a dependable supply partner?</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">Tell us what you need. We’ll help you explore the right sourcing and export options.</p>
          </div>
          <a href="#rfq" onClick={(event) => handleAnchorClick(event, "#rfq")} className="relative mt-6 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-champagne px-6 py-3 text-sm font-semibold text-[#111d2b] transition hover:bg-[#dfc484] md:mt-0 md:w-auto">
            Start an inquiry <ArrowRightIcon size={18} />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-10 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4 lg:gap-10 lg:pb-14">
          <div className="sm:col-span-2 lg:col-span-1">
            <a href="#home" onClick={(event) => handleAnchorClick(event, "#home")} className="inline-flex items-center gap-3" aria-label={`${COMPANY.shortName}, back to top`}>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-champagne/30 bg-champagne/10 text-lg font-bold text-champagne">E</span>
              <span>
                <span className="block text-sm font-bold tracking-[0.12em] text-white">{COMPANY.shortName}</span>
                <span className="mt-1 block text-[10px] uppercase tracking-[0.18em] text-white/40">India · Global reach</span>
              </span>
            </a>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/50">{COMPANY.description}</p>
          </div>

          {linkColumns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="mb-5 text-[11px] font-bold uppercase tracking-[0.2em] text-white/80">{column.title}</h3>
              <ul className="space-y-3.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} onClick={(event) => handleAnchorClick(event, link.href)} className="group inline-flex items-center gap-1.5 text-sm text-white/50 transition hover:text-white">
                      {link.label}<ArrowUpRightIcon size={13} className="opacity-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h3 className="mb-5 text-[11px] font-bold uppercase tracking-[0.2em] text-white/80">Talk to us</h3>
            <ul className="space-y-4">
              <li>
                <a href={`mailto:${CONTACT.email}`} className="inline-flex items-center gap-3 text-sm text-white/60 transition hover:text-champagne">
                  <MailIcon size={17} className="text-champagne" />{CONTACT.email}
                </a>
              </li>
              {isRealPhone && <li><a href={`tel:${CONTACT.phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-3 text-sm text-white/60 transition hover:text-champagne"><PhoneIcon size={17} className="text-champagne" />{CONTACT.phone}</a></li>}
              {isRealWhatsApp && <li><a href={`https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 text-sm text-white/60 transition hover:text-champagne"><WhatsAppIcon size={17} className="text-champagne" />WhatsApp</a></li>}
            </ul>
            <a href="#contact" onClick={(event) => handleAnchorClick(event, "#contact")} className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-champagne transition hover:text-[#e4cc95]">Contact details <ArrowRightIcon size={15} /></a>
          </div>
        </div>

        <div className="flex flex-col gap-3 pb-24 pt-6 text-xs text-white/35 sm:flex-row sm:items-center sm:justify-between sm:pb-0">
          <p>© {currentYear} {COMPANY.name}. All rights reserved.</p>
          <a href="#home" onClick={(event) => handleAnchorClick(event, "#home")} className="inline-flex items-center gap-2 transition hover:text-white/70">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}
