"use client";

import React, { useState } from "react";
import { AdviceResponse } from "../types";
import {
  TrendingUp,
  ShieldCheck,
  Coins,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  Award,
} from "lucide-react";

interface AdviceDashboardProps {
  advice: AdviceResponse;
  isDemo?: boolean;
}

export default function AdviceDashboard({ advice, isDemo }: AdviceDashboardProps) {
  const [expandedStrategy, setExpandedStrategy] = useState<number | null>(null);

  const toggleStrategy = (index: number) => {
    setExpandedStrategy(expandedStrategy === index ? null : index);
  };

  const getHealthBadgeStyles = (badge: string) => {
    switch (badge) {
      case "Excellent":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "Strong":
        return "bg-teal-500/10 text-teal-400 border-teal-500/20";
      case "Stable":
        return "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
      case "Fragile":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "Needs Attention":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      default:
        return "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";
    }
  };

  const getImpactBadgeStyles = (impact: "High" | "Medium" | "Low") => {
    switch (impact) {
      case "High":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "Medium":
        return "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
      case "Low":
        return "bg-zinc-800 text-zinc-400 border-zinc-700";
    }
  };

  const getRiskBadgeStyles = (risk: "High" | "Medium" | "Low") => {
    switch (risk) {
      case "Low":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "Medium":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "High":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
    }
  };

  // Calculate potential wealth gain in Year 10
  const finalYearIndex = advice.projectedGrowthRecommended.length - 1;
  const recommendedFinal = advice.projectedGrowthRecommended[finalYearIndex] || 0;
  const standardFinal = advice.projectedGrowthStandard[finalYearIndex] || 0;
  const potentialGain = recommendedFinal - standardFinal;

  return (
    <div className="space-y-6">
      {/* DEMO MODE NOTICE */}
      {isDemo && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-950/15 p-4 text-xs text-amber-400 flex items-start gap-3 backdrop-blur-sm animate-fade-in">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-500 mt-0.5" />
          <div>
            <span className="font-bold block mb-0.5">Simulation Mode Active</span>
            <span>
              Could not establish connection to the Groq API (verify your network or rate limit settings). The recommendations below have been dynamically calculated based on our elite offline advisor modeling logic.
            </span>
          </div>
        </div>
      )}

      {/* OVERVIEW PANEL */}
      <div className="grid gap-4 sm:grid-cols-3">
        {/* STAT 1: NET WORTH */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4 backdrop-blur-sm relative overflow-hidden group hover:border-zinc-700 transition-all duration-300">
          <div className="absolute right-[-10px] bottom-[-10px] opacity-[0.03] group-hover:scale-110 transition-transform duration-500">
            <Coins className="w-24 h-24 text-white" />
          </div>
          <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider block mb-1">
            Current Net Worth
          </span>
          <span className="text-2xl font-bold text-white tracking-tight block">
            ${advice.netWorth.toLocaleString()}
          </span>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="text-[10px] text-zinc-400 font-medium">Health Index:</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide border ${getHealthBadgeStyles(advice.financialHealthBadge)}`}>
              {advice.financialHealthBadge}
            </span>
          </div>
        </div>

        {/* STAT 2: DIVERSIFICATION */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4 backdrop-blur-sm relative overflow-hidden group hover:border-zinc-700 transition-all duration-300">
          <div className="absolute right-[-10px] bottom-[-10px] opacity-[0.03] group-hover:scale-110 transition-transform duration-500">
            <ShieldCheck className="w-24 h-24 text-white" />
          </div>
          <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider block mb-1">
            Diversification Score
          </span>
          <span className="text-2xl font-bold text-white tracking-tight block">
            {advice.diversificationScore}/100
          </span>
          <div className="mt-2.5 w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
            <div
              style={{ width: `${advice.diversificationScore}%` }}
              className={`h-full rounded-full transition-all duration-1000 ${
                advice.diversificationScore > 75
                  ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]"
                  : advice.diversificationScore > 50
                  ? "bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.4)]"
                  : "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]"
              }`}
            />
          </div>
        </div>

        {/* STAT 3: 10YR OPTIMIZED SURPLUS */}
        <div className="rounded-xl border border-emerald-900/30 bg-emerald-950/5 p-4 backdrop-blur-sm relative overflow-hidden group hover:border-emerald-500/20 transition-all duration-300 sm:col-span-1">
          <div className="absolute right-[-10px] bottom-[-10px] opacity-[0.04] group-hover:scale-110 transition-transform duration-500">
            <TrendingUp className="w-24 h-24 text-emerald-400" />
          </div>
          <span className="text-xs text-emerald-500/80 font-semibold uppercase tracking-wider block mb-1">
            10Yr Optimization Surplus
          </span>
          <span className="text-2xl font-bold text-emerald-400 tracking-tight block">
            +${potentialGain.toLocaleString()}
          </span>
          <span className="text-[10px] text-zinc-400 block mt-2 font-medium">
            Gain over current trajectory
          </span>
        </div>
      </div>

      {/* EXECUTIVE SUMMARY */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/20 p-5 space-y-4">
        <div>
          <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-1.5">
            Executive Net Worth Summary
          </h4>
          <p className="text-sm text-zinc-300 leading-relaxed font-medium">
            {advice.netWorthSummary}
          </p>
        </div>
        <div className="border-t border-zinc-800/60 pt-3.5">
          <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-1.5">
            Allocation & Risk Assessment
          </h4>
          <p className="text-sm text-zinc-300 leading-relaxed font-medium">
            {advice.allocationAnalysis}
          </p>
        </div>
      </div>

      {/* STRATEGIES ACCORDION */}
      <div>
        <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-400" />
          AI Recommended Actions & Strategies
        </h3>
        <div className="space-y-3">
          {advice.strategies.map((strategy, idx) => {
            const isExpanded = expandedStrategy === idx;
            return (
              <div
                key={idx}
                className={`rounded-xl border transition-all duration-300 ${
                  isExpanded
                    ? "border-emerald-500/40 bg-zinc-900/50 shadow-[0_4px_20px_rgba(0,0,0,0.4)]"
                    : "border-zinc-800 bg-zinc-900/20 hover:border-zinc-700 hover:bg-zinc-900/40"
                }`}
              >
                {/* Accordion Trigger */}
                <button
                  type="button"
                  onClick={() => toggleStrategy(idx)}
                  className="w-full flex items-center justify-between p-4 text-left outline-none"
                >
                  <div className="space-y-1.5 flex-1 pr-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-300 font-medium">
                        {strategy.category}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border ${getImpactBadgeStyles(strategy.impact)}`}>
                        {strategy.impact} Impact
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border ${getRiskBadgeStyles(strategy.risk)}`}>
                        {strategy.risk} Risk
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-white font-sans tracking-tight">
                      {strategy.title}
                    </h4>
                  </div>
                  <div className="p-1 rounded-lg bg-zinc-800/60 text-zinc-400 hover:text-white">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {/* Accordion Content */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-zinc-800/50 space-y-4 animate-slide-down">
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      {strategy.description}
                    </p>
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block">
                        Action Blueprint
                      </span>
                      <ol className="space-y-2">
                        {strategy.steps.map((step, sIdx) => (
                          <li key={sIdx} className="flex items-start gap-2.5 text-xs text-zinc-300 font-medium">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* TAX OPTIMIZATION CORNER */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-5 relative overflow-hidden">
        <div className="absolute right-[-20px] top-[-20px] opacity-[0.02]">
          <Lightbulb className="w-32 h-32 text-emerald-400" />
        </div>
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-emerald-400 animate-pulse" />
          Tax Optimization & Strategy Corner
        </h3>
        <ul className="space-y-3">
          {advice.taxEfficiencyTips.map((tip, idx) => (
            <li key={idx} className="flex items-start gap-3 text-xs text-zinc-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
              <span className="leading-relaxed">{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
