"use client";

import React, { useState, useMemo } from "react";
import { CURRENCIES } from "@/lib/config";
import { ChevronDownIcon } from "@/components/Icons";

// Placeholder static rates relative to USD
const STATIC_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  INR: 83.15,
  AED: 3.67,
  JPY: 150.4,
  CNY: 7.23,
  SGD: 1.34,
};

export default function CurrencyConverter() {
  const [isOpen, setIsOpen] = useState(false);
  const [amount, setAmount] = useState("1");
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("INR");

  const result = useMemo(() => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount < 0) return null;

    const fromRate = STATIC_RATES[fromCurrency] || 1;
    const toRate = STATIC_RATES[toCurrency] || 1;
    const amountInUSD = numAmount / fromRate;
    return amountInUSD * toRate;
  }, [amount, fromCurrency, toCurrency]);

  const toCurrencySymbol =
    CURRENCIES.find((c) => c.code === toCurrency)?.symbol || "";

  return (
    <div className="glass-card p-0 rounded-2xl max-w-xs w-72 overflow-hidden shadow-lg">
      {/* Toggle header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-navy hover:bg-white/40 transition-colors"
        aria-expanded={isOpen}
        aria-label="Toggle currency converter"
      >
        <span className="flex items-center gap-2">
          <span className="text-champagne text-xs">💱</span>
          Currency Reference
        </span>
        <ChevronDownIcon
          size={16}
          className={`text-text-muted transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {/* Collapsible content */}
      <div
        className={`transition-all duration-300 ease-in-out overflow-hidden ${
          isOpen ? "max-h-60 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-4 pb-4 space-y-3">
          <div className="flex gap-2">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-1/2 p-2 text-sm rounded-lg border border-navy/10 bg-white/60 focus:outline-none focus:border-champagne transition-colors"
              min="0"
              step="any"
              aria-label="Amount"
            />
            <select
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
              className="w-1/2 p-2 text-sm rounded-lg border border-navy/10 bg-white/60 focus:outline-none focus:border-champagne transition-colors"
              aria-label="From currency"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} {c.code}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <div className="w-1/2 p-2 text-sm rounded-lg border border-navy/5 bg-navy/[0.03] flex items-center font-semibold text-navy overflow-hidden">
              <span className="text-text-muted mr-1 text-xs">
                {toCurrencySymbol}
              </span>
              <span className="truncate">
                {result !== null ? result.toLocaleString(undefined, { maximumFractionDigits: 2 }) : "—"}
              </span>
            </div>
            <select
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
              className="w-1/2 p-2 text-sm rounded-lg border border-navy/10 bg-white/60 focus:outline-none focus:border-champagne transition-colors"
              aria-label="To currency"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} {c.code}
                </option>
              ))}
            </select>
          </div>

          <p className="text-[10px] text-text-muted italic text-center leading-tight">
            Indicative rates only. Contact us for current pricing.
          </p>
        </div>
      </div>
    </div>
  );
}
