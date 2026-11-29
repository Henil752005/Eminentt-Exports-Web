"use client";

import { CONTACT } from "@/lib/config";
import { useReveal } from "@/lib/hooks";
import {
  MapPinIcon,
  MailIcon,
  PhoneIcon,
  WhatsAppIcon,
  ArrowRightIcon,
} from "@/components/Icons";

const CONTACT_CARDS = [
  {
    icon: MapPinIcon,
    label: "Office",
    value: CONTACT.address,
    href: undefined as string | undefined,
  },
  {
    icon: MailIcon,
    label: "Email",
    value: CONTACT.email,
    href: `mailto:${CONTACT.email}`,
  },
  {
    icon: PhoneIcon,
    label: "Phone",
    value: CONTACT.phone,
    href: `tel:${CONTACT.phone.replace(/[^+\d]/g, "")}`,
  },
  {
    icon: WhatsAppIcon,
    label: "WhatsApp",
    value: CONTACT.whatsapp,
    href: `https://wa.me/${CONTACT.whatsapp.replace(/[^0-9]/g, "")}`,
  },
];

export default function Contact() {
  const { ref: headerRef, visible: headerVisible } = useReveal();
  const { ref: cardsRef, visible: cardsVisible } = useReveal();
  const { ref: mapRef, visible: mapVisible } = useReveal();

  return (
    <section id="contact" className="section-gradient-navy pt-16 sm:pt-20 md:pt-24 pb-6 sm:pb-8 md:pb-8">
      <div className="container-premium">
        {/* Header */}
        <div
          ref={headerRef}
          className={`text-center mb-12 sm:mb-14 transition-all duration-700 ${headerVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
            Get in Touch
          </h2>
          <div className="h-1 w-24 bg-champagne mx-auto rounded-full mb-6" />
          <p className="text-white/70 max-w-2xl mx-auto text-base sm:text-lg">
            Ready to explore how we can support your supply chain? Reach out
            today.
          </p>
        </div>

        {/* Contact Cards */}
        <div
          ref={cardsRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-14 sm:mb-16"
        >
          {CONTACT_CARDS.map((card, index) => {
            const Icon = card.icon;
            const Wrapper = card.href ? "a" : "div";
            const wrapperProps = card.href
              ? {
                  href: card.href,
                  target: card.label === "WhatsApp" ? "_blank" : undefined,
                  rel:
                    card.label === "WhatsApp"
                      ? "noopener noreferrer"
                      : undefined,
                }
              : {};

            return (
              <Wrapper
                key={card.label}
                {...wrapperProps}
                className={`glass-dark rounded-2xl p-6 text-center flex flex-col items-center justify-center min-h-[160px] transition-[background-color,opacity,transform] duration-700 hover:bg-white/10 ${
                  cardsVisible
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-6"
                }`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <Icon className="text-champagne mb-3" size={28} />
                <span className="uppercase text-xs text-white/40 font-semibold tracking-wider mb-2">
                  {card.label}
                </span>
                <span className="font-medium text-white text-sm break-all leading-snug">
                  {card.value}
                </span>
              </Wrapper>
            );
          })}
        </div>

        {/* Map Embed */}
        <div
          ref={mapRef}
          className={`w-full transition-all duration-700 ${mapVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
          {CONTACT.googleMapsEmbed ? (
            <iframe
              src={CONTACT.googleMapsEmbed}
              className="w-full h-64 md:h-80 rounded-2xl border-0"
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Office location"
            />
          ) : (
            <div className="w-full h-64 md:h-80 rounded-2xl glass-dark flex flex-col items-center justify-center gap-3 border border-white/5">
              <MapPinIcon className="text-white/20" size={40} />
              <span className="text-white/40 text-sm">
                Google Maps — Add your embed URL in config
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-8 sm:mt-10">
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.address)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-full font-medium border border-white/20 text-white hover:bg-white/10 transition-all text-sm"
          >
            Get Directions
            <ArrowRightIcon size={16} />
          </a>
          <a
            href="#rfq"
            onClick={(e) => {
              e.preventDefault();
              document
                .getElementById("rfq")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className="btn-champagne"
          >
            Contact Us
          </a>
        </div>
      </div>
    </section>
  );
}
