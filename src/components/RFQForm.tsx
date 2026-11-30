"use client";

import React, { useEffect, useState } from "react";
import { CONTACT } from "@/lib/config";
import type { CatalogueCategory, CatalogueProduct } from "@/lib/server/catalogue";
import { ArrowRightIcon } from "@/components/Icons";
import { useReveal } from "@/lib/hooks";

interface FormState {
  name: string;
  company: string;
  email: string;
  phone: string;
  country: string;
  product: string;
  quantity: string;
  unit: string;
  destination: string;
  packaging: string;
  application: string;
  additionalInfo: string;
}

const initialFormState: FormState = {
  name: "",
  company: "",
  email: "",
  phone: "",
  country: "",
  product: "",
  quantity: "",
  unit: "MT",
  destination: "",
  packaging: "",
  application: "",
  additionalInfo: "",
};

type ErrorsState = Partial<Record<keyof FormState, string>>;

export default function RFQForm({ categories, products }: { categories: CatalogueCategory[]; products: CatalogueProduct[] }) {
  const [formData, setFormData] = useState<FormState>(initialFormState);
  const [errors, setErrors] = useState<ErrorsState>({});
  const [emailDraftOpened, setEmailDraftOpened] = useState(false);
  const { ref, visible } = useReveal();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const requestedProduct = new URLSearchParams(window.location.search).get("product");
      if (!requestedProduct) return;
      const selected = products.find((product) => product.slug === requestedProduct || product.name === requestedProduct);
      const selectedCategory = categories.find((category) => category.name === requestedProduct);
      const selectedSubcategory = categories.flatMap((category) => category.subcategories).find((subcategory) => subcategory.name === requestedProduct);
      if (selected) setFormData((previous) => ({ ...previous, product: selected.name }));
      else if (selectedCategory) setFormData((previous) => ({ ...previous, product: selectedCategory.name }));
      else if (selectedSubcategory) setFormData((previous) => ({ ...previous, product: selectedSubcategory.name }));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [categories, products]);

  const selectedProduct = products.find((product) => product.name === formData.product);
  const categoryFromSubcategory = categories.find((category) => category.subcategories.some((subcategory) => subcategory.name === formData.product));
  const selectedCategory = categories.find((category) => category.id === selectedProduct?.categoryId) || categories.find((category) => category.name === formData.product) || categoryFromSubcategory;
  const selectedSubcategory = selectedProduct
    ? selectedCategory?.subcategories.find((subcategory) => subcategory.id === selectedProduct.subcategoryId)
    : categoryFromSubcategory?.subcategories.find((subcategory) => subcategory.name === formData.product);

  const validate = () => {
    const newErrors: ErrorsState = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.company.trim()) newErrors.company = "Company is required";
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!formData.country.trim()) newErrors.country = "Country is required";
    if (!formData.product) newErrors.product = "Please select a product";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      const subject = `Quote request: ${formData.product} — ${formData.company}`;
      const productContext = selectedProduct
        ? [
            `Category: ${selectedProduct.categoryName || "Not provided"}`,
            `Subcategory: ${selectedProduct.subcategoryName || "Not provided"}`,
            selectedProduct.chemicalName && `Chemical name: ${selectedProduct.chemicalName}`,
            selectedProduct.casNumber && `CAS number: ${selectedProduct.casNumber}`,
            selectedProduct.grade && `Listed grade: ${selectedProduct.grade}`,
          ].filter((line): line is string => Boolean(line))
        : selectedSubcategory
          ? [`Category: ${selectedCategory?.name || "Not provided"}`, `Subcategory: ${selectedSubcategory.name}`]
          : selectedCategory
            ? [`Category: ${selectedCategory.name}`]
            : [];
      const body = [
        `Name: ${formData.name}`,
        `Company: ${formData.company}`,
        `Email: ${formData.email}`,
        `Phone / WhatsApp: ${formData.phone || "Not provided"}`,
        `Country: ${formData.country}`,
        `Product: ${formData.product}`,
        ...productContext,
        `Quantity: ${formData.quantity ? `${formData.quantity} ${formData.unit}` : "Not provided"}`,
        `Destination: ${formData.destination || "Not provided"}`,
        `Packaging: ${formData.packaging || "Not provided"}`,
        `Application / end use: ${formData.application || "Not provided"}`,
        `Additional requirements: ${formData.additionalInfo || "None"}`,
      ].join("\n");

      window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setEmailDraftOpened(true);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormState]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const inputClass = (field: keyof FormState) =>
    `form-input ${errors[field] ? "!border-red-400 focus:!border-red-400 focus:!ring-red-100" : ""}`;

  return (
    <section id="rfq" className="bg-white py-20 sm:py-24 md:py-32">
      <div
        ref={ref}
        className={`container-premium transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
      >
        <div className="glass-section p-8 sm:p-10 md:p-14">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-navy mb-4">
            Let&apos;s Build Your Supply Chain
            <span className="text-champagne">.</span>
          </h2>
          <div className="h-1 w-24 bg-champagne mx-auto rounded-full" />
        </div>

        <div className="max-w-4xl mx-auto">
          <>
            {emailDraftOpened && (
              <div className="mb-6 rounded-xl border border-champagne/30 bg-champagne/10 p-4 text-sm text-navy" role="status">
                Your email app should open with this inquiry prepared. Please send the draft to complete your request. If it did not open, email <a className="font-semibold underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
              </div>
            )}
            <form
              onSubmit={handleSubmit}
              className="glass-card-static p-8 md:p-12 rounded-3xl"
              noValidate
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16">
                {/* Left: Buyer Information */}
                <div className="space-y-5">
                  <h3 className="text-xs font-semibold text-text-muted tracking-[0.15em] uppercase mb-2">
                    Buyer Information
                  </h3>

                  <div>
                    <input
                      type="text"
                      name="name"
                      placeholder="Name *"
                      value={formData.name}
                      onChange={handleChange}
                      className={inputClass("name")}
                      aria-required="true"
                    />
                    {errors.name && (
                      <p className="text-red-500 text-xs mt-1.5 ml-1">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <input
                      type="text"
                      name="company"
                      placeholder="Company *"
                      value={formData.company}
                      onChange={handleChange}
                      className={inputClass("company")}
                      aria-required="true"
                    />
                    {errors.company && (
                      <p className="text-red-500 text-xs mt-1.5 ml-1">
                        {errors.company}
                      </p>
                    )}
                  </div>

                  <div>
                    <input
                      type="email"
                      name="email"
                      placeholder="Email *"
                      value={formData.email}
                      onChange={handleChange}
                      className={inputClass("email")}
                      aria-required="true"
                    />
                    {errors.email && (
                      <p className="text-red-500 text-xs mt-1.5 ml-1">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <input
                      type="text"
                      name="phone"
                      placeholder="Phone / WhatsApp"
                      value={formData.phone}
                      onChange={handleChange}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <input
                      type="text"
                      name="country"
                      placeholder="Country *"
                      value={formData.country}
                      onChange={handleChange}
                      className={inputClass("country")}
                      aria-required="true"
                    />
                    {errors.country && (
                      <p className="text-red-500 text-xs mt-1.5 ml-1">
                        {errors.country}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right: Requirement Details */}
                <div className="space-y-5">
                  <h3 className="text-xs font-semibold text-text-muted tracking-[0.15em] uppercase mb-2">
                    Requirement Details
                  </h3>

                  <div>
                    <select
                      name="product"
                      value={formData.product}
                      onChange={handleChange}
                      className={inputClass("product")}
                      aria-required="true"
                    >
                      <option value="">Select a Product *</option>
                      {products.length > 0 && <optgroup label="Products">{products.map((product) => <option key={product.id} value={product.name}>{product.name}</option>)}</optgroup>}
                      <optgroup label="Product categories">{categories.map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}</optgroup>
                      <optgroup label="Subcategories">{categories.flatMap((category) => category.subcategories.map((subcategory) => <option key={subcategory.id} value={subcategory.name}>{category.name} · {subcategory.name}</option>))}</optgroup>
                    </select>
                    {formData.product && <p className="mt-2 text-xs text-text-muted" aria-live="polite">{selectedProduct ? [selectedProduct.categoryName, selectedProduct.subcategoryName].filter(Boolean).join(" · ") : selectedSubcategory ? [selectedCategory?.name, selectedSubcategory.name].filter(Boolean).join(" · ") : selectedCategory?.name}</p>}
                    {errors.product && (
                      <p className="text-red-500 text-xs mt-1.5 ml-1">
                        {errors.product}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-1">
                      <input
                        type="text"
                        name="quantity"
                        placeholder="Quantity"
                        value={formData.quantity}
                        onChange={handleChange}
                        className="form-input"
                      />
                    </div>
                    <div className="w-28">
                      <select
                        name="unit"
                        value={formData.unit}
                        onChange={handleChange}
                        className="form-input"
                      >
                        <option value="MT">MT</option>
                        <option value="KG">KG</option>
                        <option value="Liters">Liters</option>
                        <option value="Drums">Drums</option>
                        <option value="Bags">Bags</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <input
                      type="text"
                      name="destination"
                      placeholder="Destination Port / City"
                      value={formData.destination}
                      onChange={handleChange}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <input
                      type="text"
                      name="packaging"
                      placeholder="Packaging Requirement"
                      value={formData.packaging}
                      onChange={handleChange}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <input
                      type="text"
                      name="application"
                      placeholder="Application / End Use"
                      value={formData.application}
                      onChange={handleChange}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <textarea
                      name="additionalInfo"
                      placeholder="Additional Requirements..."
                      value={formData.additionalInfo}
                      onChange={handleChange}
                      rows={3}
                      className="form-input resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Submit button — inside the form for proper native form submission */}
              <div className="mt-10">
                <button
                  type="submit"
                  className="btn-champagne w-full py-4 text-lg font-semibold justify-center group"
                >
                  Request a Quote
                  <ArrowRightIcon
                    size={20}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </button>
              </div>
            </form>
          </>
        </div>
        </div>
      </div>
    </section>
  );
}
