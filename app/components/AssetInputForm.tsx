"use client";

import React from "react";
import { AssetInputs, LiabilityInputs } from "../types";
import { Wallet, TrendingUp, Home, CircleDollarSign, ShieldAlert, KeyRound, Percent, AlertCircle, Coins } from "lucide-react";

interface AssetInputFormProps {
  assets: AssetInputs;
  onAssetChange: (key: keyof AssetInputs, value: number) => void;
  liabilities: LiabilityInputs;
  onLiabilityChange: (key: keyof LiabilityInputs, value: number) => void;
}

export default function AssetInputForm({
  assets,
  onAssetChange,
  liabilities,
  onLiabilityChange,
}: AssetInputFormProps) {
  const assetFields: { key: keyof AssetInputs; label: string; icon: React.ElementType; placeholder: string; desc: string }[] = [
    {
      key: "liquid",
      label: "Cash & Liquid Savings",
      icon: Wallet,
      placeholder: "e.g. 10000",
      desc: "Checking, savings, HYSAs, CDs",
    },
    {
      key: "equities",
      label: "Stocks, Bonds & ETFs",
      icon: TrendingUp,
      placeholder: "e.g. 25000",
      desc: "Brokerage accounts, mutual funds",
    },
    {
      key: "realEstate",
      label: "Real Estate & Property",
      icon: Home,
      placeholder: "e.g. 250000",
      desc: "Primary residence, land, rentals",
    },
    {
      key: "crypto",
      label: "Digital & Crypto Assets",
      icon: CircleDollarSign,
      placeholder: "e.g. 5000",
      desc: "Bitcoin, Ethereum, digital tokens",
    },
    {
      key: "alternatives",
      label: "Alternative Assets",
      icon: Coins,
      placeholder: "e.g. 15000",
      desc: "Gold, commodities, private equity, art",
    },
    {
      key: "retirement",
      label: "Retirement Accounts",
      icon: KeyRound,
      placeholder: "e.g. 45000",
      desc: "Traditional / Roth 401(k), IRAs",
    },
  ];

  const liabilityFields: { key: keyof LiabilityInputs; label: string; icon: React.ElementType; placeholder: string; desc: string }[] = [
    {
      key: "mortgage",
      label: "Mortgage Balance",
      icon: Home,
      placeholder: "e.g. 180000",
      desc: "Remaining home loan balance",
    },
    {
      key: "loans",
      label: "Student & Auto Loans",
      icon: Percent,
      placeholder: "e.g. 15000",
      desc: "Vehicles, education, personal lines",
    },
    {
      key: "creditCard",
      label: "Credit Card Debt",
      icon: ShieldAlert,
      placeholder: "e.g. 1200",
      desc: "High-interest outstanding balances",
    },
    {
      key: "otherDebt",
      label: "Other Liabilities",
      icon: AlertCircle,
      placeholder: "e.g. 5000",
      desc: "Private debts, tax liabilities",
    },
  ];

  const handleInputChange = (
    type: "asset" | "liability",
    key: string,
    value: string
  ) => {
    // Remove non-numeric characters (except decimals)
    const cleaned = value.replace(/[^0-9.]/g, "");
    const numValue = cleaned === "" ? 0 : parseFloat(cleaned);
    
    if (type === "asset") {
      onAssetChange(key as keyof AssetInputs, numValue);
    } else {
      onLiabilityChange(key as keyof LiabilityInputs, numValue);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2 w-full">
      {/* ASSETS SECTION */}
      <div>
        <div className="flex items-center gap-2 mb-4 border-b border-zinc-800 pb-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <h2 className="text-lg font-semibold tracking-tight text-white">Your Assets</h2>
        </div>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {assetFields.map((field) => {
            const Icon = field.icon;
            const displayValue = assets[field.key] === 0 ? "" : assets[field.key];
            return (
              <div
                key={field.key}
                className="group relative flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 transition-all duration-300 hover:border-emerald-500/30 hover:bg-zinc-900/80 backdrop-blur-sm"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform duration-300" />
                  <label htmlFor={`asset-${field.key}`} className="text-sm font-medium text-zinc-300">
                    {field.label}
                  </label>
                </div>
                <p className="text-xs text-zinc-500 mb-3 font-medium">{field.desc}</p>
                <div className="relative mt-auto">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 font-semibold">$</span>
                  <input
                    id={`asset-${field.key}`}
                    type="text"
                    inputMode="numeric"
                    placeholder={field.placeholder}
                    value={displayValue}
                    onChange={(e) => handleInputChange("asset", field.key, e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-black/40 py-2 pl-7 pr-3 text-sm text-white placeholder-zinc-600 outline-none transition-all focus:border-emerald-500 focus:bg-black/60 focus:ring-1 focus:ring-emerald-500/30 font-medium"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* LIABILITIES SECTION */}
      <div>
        <div className="flex items-center gap-2 mb-4 border-b border-zinc-800 pb-2">
          <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
          <h2 className="text-lg font-semibold tracking-tight text-white">Your Liabilities</h2>
        </div>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {liabilityFields.map((field) => {
            const Icon = field.icon;
            const displayValue = liabilities[field.key] === 0 ? "" : liabilities[field.key];
            return (
              <div
                key={field.key}
                className="group relative flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 transition-all duration-300 hover:border-rose-500/30 hover:bg-zinc-900/80 backdrop-blur-sm"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon className="w-4 h-4 text-rose-400 group-hover:scale-110 transition-transform duration-300" />
                  <label htmlFor={`liability-${field.key}`} className="text-sm font-medium text-zinc-300">
                    {field.label}
                  </label>
                </div>
                <p className="text-xs text-zinc-500 mb-3 font-medium">{field.desc}</p>
                <div className="relative mt-auto">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 font-semibold">$</span>
                  <input
                    id={`liability-${field.key}`}
                    type="text"
                    inputMode="numeric"
                    placeholder={field.placeholder}
                    value={displayValue}
                    onChange={(e) => handleInputChange("liability", field.key, e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-black/40 py-2 pl-7 pr-3 text-sm text-white placeholder-zinc-600 outline-none transition-all focus:border-rose-500 focus:bg-black/60 focus:ring-1 focus:ring-rose-500/30 font-medium"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
