// ============================================================
// EMINENTT EXPORTS INDIA PVT. LTD. — Centralized Configuration
// ============================================================
// All company-specific content is stored here.
// Update this file to change information across the entire site.
// ============================================================

export const COMPANY = {
  name: "EMINENTT EXPORTS INDIA PVT. LTD.",
  shortName: "EMINENTT EXPORTS",
  tagline: "Global Trade. Indian Excellence.",
  description:
    "EMINENTT EXPORTS INDIA PVT. LTD. connects global buyers with reliable Indian sources for chemicals and industrial raw materials.",
  heroSubtitle:
    "Connecting trusted Indian supply with businesses worldwide through reliable sourcing, quality-driven exports, and efficient global logistics.",
  origin: "India",
} as const;

export const CONTACT = {
  address: "Your Company Address, City, State, India — PIN Code",
  email: "info@eminenttexports.com",
  phone: "+91-XXXX-XXXXXX",
  whatsapp: "+91XXXXXXXXXX",
  whatsappMessage:
    "Hello, I am interested in learning more about your export products and services. Could you please share details?",
  googleMapsEmbed: "", // Paste your Google Maps embed URL here
} as const;

export const DOWNLOADS = {
  companyProfilePdf: "/downloads/company-profile.pdf",
  productCataloguePdf: "/downloads/product-catalogue.pdf",
} as const;

export const STATS = [
  { label: "Years of Experience", value: "XX", suffix: "+" },
  { label: "Countries Served", value: "XX", suffix: "+" },
  { label: "Product Categories", value: "XX", suffix: "+" },
  { label: "Global Shipments", value: "XX", suffix: "+" },
] as const;

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/#about" },
  { label: "Products", href: "/#products" },
  { label: "Industries", href: "/#industries" },
  { label: "Global Presence", href: "/#global" },
  { label: "Quality", href: "/#quality" },
  { label: "Contact", href: "/#contact" },
] as const;

export const ABOUT_CARDS = [
  {
    title: "Reliable Sourcing",
    description:
      "Consistent access to dependable Indian manufacturers and suppliers across chemicals and industrial raw materials.",
    icon: "shield",
  },
  {
    title: "Quality Driven",
    description:
      "Quality-conscious sourcing with structured documentation and specification management.",
    icon: "award",
  },
  {
    title: "Global Logistics",
    description:
      "Coordinated export logistics from origin to destination, across sea and air freight.",
    icon: "globe",
  },
  {
    title: "Long-Term Partnerships",
    description:
      "Built around reliable, transparent business relationships with buyers worldwide.",
    icon: "handshake",
  },
] as const;

export interface ProductCategory {
  id: string;
  name: string;
  description: string;
  applications: string[];
  image: string;
  subcategories: string[];
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: "industrial-chemicals",
    name: "Industrial Chemicals",
    description:
      "A comprehensive range of industrial chemicals sourced from trusted Indian manufacturers for global industrial applications.",
    applications: [
      "Manufacturing processes",
      "Water treatment",
      "Surface treatment",
      "Industrial cleaning",
    ],
    image: "/images/products/industrial-chemicals.jpg",
    subcategories: [
      "Acids & Alkalis",
      "Solvents",
      "Industrial Salts",
      "Process Chemicals",
    ],
  },
  {
    id: "commodity-chemicals",
    name: "Commodity Chemicals",
    description:
      "High-volume commodity chemicals with consistent quality and competitive pricing for international markets.",
    applications: [
      "Bulk industrial use",
      "Chemical manufacturing",
      "Processing industries",
    ],
    image: "/images/products/commodity-chemicals.jpg",
    subcategories: [
      "Basic Chemicals",
      "Commodity Acids",
      "Commodity Alkalis",
      "Bulk Solvents",
    ],
  },
  {
    id: "specialty-chemicals",
    name: "Specialty Chemicals",
    description:
      "Specialty chemical products tailored for specific industrial applications and performance requirements.",
    applications: [
      "Specialty manufacturing",
      "Performance applications",
      "Niche industrial use",
    ],
    image: "/images/products/specialty-chemicals.jpg",
    subcategories: [
      "Performance Chemicals",
      "Specialty Additives",
      "Custom Formulations",
    ],
  },
  {
    id: "fertilizer-chemicals",
    name: "Fertilizer Chemicals",
    description:
      "Fertilizer-grade chemicals and nutrient inputs for agricultural applications worldwide.",
    applications: [
      "Agriculture",
      "Soil nutrition",
      "Crop enhancement",
      "Fertigation",
    ],
    image: "/images/products/fertilizer-chemicals.jpg",
    subcategories: [
      "Nitrogen-based",
      "Phosphate-based",
      "Potash-based",
      "Micronutrients",
    ],
  },
  {
    id: "petrochemicals",
    name: "Petrochemicals",
    description:
      "Petrochemical products and derivatives sourced from reliable Indian producers for international supply.",
    applications: [
      "Polymer production",
      "Chemical synthesis",
      "Fuel additives",
      "Industrial feedstock",
    ],
    image: "/images/products/petrochemicals.jpg",
    subcategories: [
      "Olefins",
      "Aromatics",
      "Intermediates",
      "Petrochemical Derivatives",
    ],
  },
  {
    id: "industrial-raw-materials",
    name: "Industrial Raw Materials",
    description:
      "Essential industrial raw materials for manufacturing and processing industries across global markets.",
    applications: [
      "Manufacturing input",
      "Construction materials",
      "Metal processing",
      "General industry",
    ],
    image: "/images/products/industrial-raw-materials.jpg",
    subcategories: [
      "Minerals",
      "Metal Compounds",
      "Industrial Fillers",
      "Construction Chemicals",
    ],
  },
  {
    id: "manufacturing-inputs",
    name: "Manufacturing Inputs",
    description:
      "Critical manufacturing input materials with consistent quality for production-line continuity.",
    applications: [
      "Production lines",
      "Assembly manufacturing",
      "Process industries",
    ],
    image: "/images/products/manufacturing-inputs.jpg",
    subcategories: [
      "Production Chemicals",
      "Processing Aids",
      "Manufacturing Additives",
    ],
  },
  {
    id: "process-materials",
    name: "Process Materials",
    description:
      "Specialized process materials designed for industrial processing and treatment applications.",
    applications: [
      "Industrial processing",
      "Treatment applications",
      "Quality control",
    ],
    image: "/images/products/process-materials.jpg",
    subcategories: [
      "Treatment Chemicals",
      "Catalysts",
      "Processing Agents",
      "Auxiliaries",
    ],
  },
];

export const WHY_CHOOSE_US = [
  {
    title: "Reliable Supply",
    description: "Consistent sourcing and supply coordination from trusted Indian manufacturers.",
    icon: "package",
  },
  {
    title: "Quality Focus",
    description:
      "Quality-conscious sourcing with specification management and documentation.",
    icon: "checkCircle",
  },
  {
    title: "Global Logistics",
    description:
      "Coordinated export logistics from origin to destination across sea and air freight.",
    icon: "truck",
  },
  {
    title: "Professional Documentation",
    description:
      "Structured export documentation and compliance support for international trade.",
    icon: "fileText",
  },
  {
    title: "Responsive Communication",
    description:
      "Clear, proactive communication throughout the inquiry and order cycle.",
    icon: "messageCircle",
  },
  {
    title: "Long-Term Partnerships",
    description:
      "Built around reliable business relationships and consistent buyer satisfaction.",
    icon: "users",
  },
] as const;

export const EXPORT_PROCESS = [
  {
    step: "01",
    title: "Inquiry",
    description: "Buyer submits requirements and specifications.",
  },
  {
    step: "02",
    title: "Sourcing",
    description: "Product and supplier requirements are evaluated and matched.",
  },
  {
    step: "03",
    title: "Quality & Documentation",
    description: "Specifications, quality checks, and documentation are coordinated.",
  },
  {
    step: "04",
    title: "Packing & Logistics",
    description: "Cargo preparation, packaging, and shipment coordination.",
  },
  {
    step: "05",
    title: "Shipment",
    description: "Cargo moves through international logistics channels.",
  },
  {
    step: "06",
    title: "Delivery",
    description: "Shipment reaches the buyer's destination port or facility.",
  },
] as const;

export const INDUSTRIES = [
  {
    name: "Manufacturing",
    description: "Industrial and production manufacturing",
    icon: "factory",
  },
  {
    name: "Chemicals",
    description: "Chemical processing and production",
    icon: "flask",
  },
  {
    name: "Agriculture",
    description: "Agricultural and crop nutrition",
    icon: "leaf",
  },
  {
    name: "Industrial Processing",
    description: "Process and treatment industries",
    icon: "settings",
  },
  {
    name: "Construction",
    description: "Construction materials and chemicals",
    icon: "building",
  },
  {
    name: "Trading & Distribution",
    description: "Global commodity trading and distribution",
    icon: "arrowUpRight",
  },
] as const;

export const CERTIFICATIONS = [
  {
    title: "Quality Certifications",
    description: "Industry-standard quality management certifications.",
    placeholder: "Certification details to be updated",
  },
  {
    title: "Compliance Documentation",
    description: "Regulatory compliance and documentation support.",
    placeholder: "Compliance details to be updated",
  },
  {
    title: "Product Specifications",
    description: "Detailed product specification sheets and COA.",
    placeholder: "Specification details to be updated",
  },
  {
    title: "Testing & Inspection",
    description: "Third-party testing and inspection documentation.",
    placeholder: "Testing details to be updated",
  },
  {
    title: "Export Documentation",
    description: "Complete export documentation and trade compliance.",
    placeholder: "Export documentation details to be updated",
  },
] as const;

export const CURRENCIES = [
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "GBP", name: "British Pound", symbol: "£" },
  { code: "INR", name: "Indian Rupee", symbol: "₹" },
  { code: "AED", name: "UAE Dirham", symbol: "د.إ" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥" },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥" },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$" },
] as const;

export const GLOBAL_DESTINATIONS = [
  { name: "Southeast Asia", lat: 13.7563, lng: 100.5018 },
  { name: "Middle East", lat: 25.276987, lng: 55.296249 },
  { name: "East Africa", lat: -1.2921, lng: 36.8219 },
  { name: "Europe", lat: 51.5074, lng: -0.1278 },
  { name: "South America", lat: -23.5505, lng: -46.6333 },
  { name: "North America", lat: 40.7128, lng: -74.006 },
  { name: "East Asia", lat: 35.6762, lng: 139.6503 },
  { name: "Oceania", lat: -33.8688, lng: 151.2093 },
] as const;

export const INDIA_COORDS = { lat: 20.5937, lng: 78.9629 };

export const SEO = {
  title: "EMINENTT EXPORTS INDIA PVT. LTD. | Global Trade. Indian Excellence.",
  description:
    "EMINENTT EXPORTS INDIA PVT. LTD. connects global buyers with reliable Indian sources for chemicals and industrial raw materials.",
  url: "https://www.eminenttexports.com",
  image: "/og-image.jpg",
} as const;
