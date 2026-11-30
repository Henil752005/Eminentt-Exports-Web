import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Statistics from "@/components/Statistics";
import About from "@/components/About";
import Products from "@/components/Products";
import WhyUs from "@/components/WhyUs";
import Quality from "@/components/Quality";
import ExportProcess from "@/components/ExportProcess";
import GlobalPresence from "@/components/GlobalPresence";
import Industries from "@/components/Industries";
import Logistics from "@/components/Logistics";
import RFQForm from "@/components/RFQForm";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import CurrencyConverter from "@/components/CurrencyConverter";
import { getCategories, getProducts } from "@/lib/server/catalogue";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default function Home() {
  const categories = getCategories();
  const products = getProducts();
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Statistics />
        <About />
        <Products categories={categories} products={products} />
        <WhyUs />
        <Quality />
        <ExportProcess />
        <GlobalPresence />
        <Industries />
        <Logistics />
        <RFQForm categories={categories} products={products} />
        <Contact />
      </main>
      <Footer />
      <WhatsAppButton />
      {/* Currency converter can be integrated in the navbar or as a floating widget */}
      <div className="fixed bottom-28 right-6 z-40 hidden lg:block">
        <CurrencyConverter />
      </div>
    </>
  );
}
