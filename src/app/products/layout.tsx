import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";

export default function ProductsLayout({ children }: { children: ReactNode }) {
  return <><Navbar/>{children}<Footer/><WhatsAppButton/></>;
}
