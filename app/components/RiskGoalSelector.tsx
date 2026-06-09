"use client";

import React from "react";
import { RiskTolerance, InvestmentHorizon, InvestmentGoal, InvestorProfile } from "../types";
import { Gauge, Hourglass, Landmark, Flame, Shield, Briefcase, Rocket, PiggyBank, HeartHandshake } from "lucide-react";

interface RiskGoalSelectorProps {
  profile: InvestorProfile;
  onChange: (profile: InvestorProfile) => void;
}

export default function RiskGoalSelector({ profile, onChange }: RiskGoalSelectorProps) {
  const riskLevels: {
    key: RiskTolerance;
    label: string;
    description: string;
    icon: React.ElementType;
    colorClass: string;
    badgeColor: string;
  }[] = [
    {
      key: "conservative",
      label: "Conservative",
      description: "Priority is preserving capital. Low volatility, lower yields (HYSAs, T-bills).",
      icon: Shield,
      colorClass: "border-blue-500/20 hover:border-blue-500/40 bg-blue-950/5 hover:bg-blue-950/10 text-blue-400",
      badgeColor: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    },
    {
      key: "moderate",
      label: "Moderate",
      description: "Accept low risk. Focus on income and capital stability with modest growth.",
      icon: HeartHandshake,
      colorClass: "border-cyan-500/20 hover:border-cyan-500/40 bg-cyan-950/5 hover:bg-cyan-950/10 text-cyan-400",
      badgeColor: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    },
    {
      key: "balanced",
      label: "Balanced",
      description: "Balance growth and capital preservation. Moderate volatility (Classic 60/40 stock/bond).",
      icon: Gauge,
      colorClass: "border-emerald-500/20 hover:border-emerald-500/40 bg-emerald-950/5 hover:bg-emerald-950/10 text-emerald-400",
      badgeColor: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    },
    {
      key: "aggressive",
      label: "Aggressive",
      description: "Priority is capital appreciation. Accept high volatility for superior returns (Stocks, ETFs).",
      icon: Rocket,
      colorClass: "border-amber-500/20 hover:border-amber-500/40 bg-amber-950/5 hover:bg-amber-950/10 text-amber-400",
      badgeColor: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    },
    {
      key: "hyper-aggressive",
      label: "Hyper-Aggressive",
      description: "Maximize potential gains. Tolerate massive drawdown and high risk (Tech growth, Crypto, VC).",
      icon: Flame,
      colorClass: "border-rose-500/20 hover:border-rose-500/40 bg-rose-950/5 hover:bg-rose-950/10 text-rose-400",
      badgeColor: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    },
  ];

  const horizons: { key: InvestmentHorizon; label: string; desc: string; icon: React.ElementType }[] = [
    { key: "short", label: "Short Term", desc: "< 3 Years. Prioritize liquidity.", icon: Hourglass },
    { key: "medium", label: "Medium Term", desc: "3 - 7 Years. Balanced approach.", icon: Hourglass },
    { key: "long", label: "Long Term", desc: "7+ Years. Optimize for compounding.", icon: Hourglass },
  ];

  const goals: { key: InvestmentGoal; label: string; desc: string; icon: React.ElementType }[] = [
    { key: "retirement", label: "Retirement Funding", desc: "Build secure long-term egg nest.", icon: PiggyBank },
    { key: "growth", label: "Wealth Growth", desc: "Maximize assets appreciation.", icon: Rocket },
    { key: "income", label: "Passive Income Stream", desc: "Generate recurring cash flow.", icon: Landmark },
    { key: "preservation", label: "Capital Preservation", desc: "Hedge inflation and keep assets safe.", icon: Shield },
  ];

  const updateProfile = <K extends keyof InvestorProfile>(key: K, value: InvestorProfile[K]) => {
    onChange({
      ...profile,
      [key]: value,
    });
  };

  return (
    <div className="space-y-8">
      {/* TIME HORIZON */}
      <div>
        <div className="flex items-center gap-2 mb-4 border-b border-zinc-800 pb-2">
          <Hourglass className="w-4 h-4 text-emerald-400" />
          <h2 className="text-lg font-semibold tracking-tight text-white">Investment Time Horizon</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {horizons.map((horizon) => {
            const isSelected = profile.horizon === horizon.key;
            return (
              <button
                key={horizon.key}
                type="button"
                onClick={() => updateProfile("horizon", horizon.key)}
                className={`flex flex-col text-left p-4 rounded-xl border transition-all duration-300 ${
                  isSelected
                    ? "border-emerald-500 bg-emerald-950/15 text-white ring-1 ring-emerald-500/30"
                    : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900/60"
                }`}
              >
                <span className="font-semibold text-sm mb-1">{horizon.label}</span>
                <span className="text-xs text-zinc-500 leading-relaxed">{horizon.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* INVESTMENT GOAL */}
      <div>
        <div className="flex items-center gap-2 mb-4 border-b border-zinc-800 pb-2">
          <Briefcase className="w-4 h-4 text-emerald-400" />
          <h2 className="text-lg font-semibold tracking-tight text-white">Financial Goal</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {goals.map((goal) => {
            const Icon = goal.icon;
            const isSelected = profile.goal === goal.key;
            return (
              <button
                key={goal.key}
                type="button"
                onClick={() => updateProfile("goal", goal.key)}
                className={`flex items-start gap-3 text-left p-4 rounded-xl border transition-all duration-300 ${
                  isSelected
                    ? "border-emerald-500 bg-emerald-950/15 text-white ring-1 ring-emerald-500/30"
                    : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900/60"
                }`}
              >
                <div className={`p-2 rounded-lg ${isSelected ? "bg-emerald-500/25 text-emerald-400" : "bg-zinc-800/80 text-zinc-400"}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <span className="block font-semibold text-sm mb-0.5">{goal.label}</span>
                  <span className="text-xs text-zinc-500 leading-relaxed">{goal.desc}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* RISK TOLERANCE */}
      <div>
        <div className="flex items-center gap-2 mb-4 border-b border-zinc-800 pb-2">
          <Gauge className="w-4 h-4 text-emerald-400" />
          <h2 className="text-lg font-semibold tracking-tight text-white">Risk Tolerance Profile</h2>
        </div>
        <div className="space-y-3">
          {riskLevels.map((risk) => {
            const Icon = risk.icon;
            const isSelected = profile.riskTolerance === risk.key;
            return (
              <button
                key={risk.key}
                type="button"
                onClick={() => updateProfile("riskTolerance", risk.key)}
                className={`w-full flex items-start gap-4 p-4 rounded-xl border text-left transition-all duration-300 ${
                  isSelected
                    ? `border-${risk.key === "conservative" ? "blue" : risk.key === "moderate" ? "cyan" : risk.key === "balanced" ? "emerald" : risk.key === "aggressive" ? "amber" : "rose"}-500 bg-zinc-900 text-white ring-1 ring-zinc-500/20`
                    : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900/60"
                }`}
              >
                <div className={`p-2.5 rounded-xl border mt-0.5 ${isSelected ? risk.badgeColor : "border-zinc-800 bg-zinc-800 text-zinc-500"}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className={`font-semibold text-sm ${isSelected ? "text-white font-bold" : "text-zinc-300"}`}>
                      {risk.label}
                    </span>
                    {isSelected && (
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border ${risk.badgeColor}`}>
                        Selected Profile
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500 leading-relaxed">{risk.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
