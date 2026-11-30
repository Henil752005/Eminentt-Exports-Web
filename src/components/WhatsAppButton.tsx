"use client";

import { CONTACT } from "@/lib/config";
import { WhatsAppIcon } from "@/components/Icons";

export default function WhatsAppButton() {
  const phoneNumber = CONTACT.whatsapp.replace(/[^0-9]/g, "");
  if (phoneNumber.length < 8) return null;
  const message = encodeURIComponent(CONTACT.whatsappMessage);
  const url = `https://wa.me/${phoneNumber}?text=${message}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-float"
      aria-label="Contact us on WhatsApp"
      title="Chat with us on WhatsApp"
    >
      <WhatsAppIcon size={28} />
    </a>
  );
}
