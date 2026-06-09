"use client";

import React, { useState, useEffect } from "react";
import { AssetInputs, LiabilityInputs, InvestorProfile, AdviceResponse } from "../types";
import AssetInputForm from "./AssetInputForm";
import RiskGoalSelector from "./RiskGoalSelector";
import AdviceDashboard from "./AdviceDashboard";
import WealthCharts from "./WealthCharts";
import ChatAssistant from "./ChatAssistant";
import { getInvestmentAdvice } from "../actions/getInvestmentAdvice";
import { BrainCircuit, RefreshCw, Cpu, Landmark, ArrowRight, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";

export default function AuraWealthAdvisor() {
  const [assets, setAssets] = useState<AssetInputs>({
    liquid: 0,
    equities: 0,
    realEstate: 0,
    crypto: 0,
    alternatives: 0,
    retirement: 0,
  });

  const [liabilities, setLiabilities] = useState<LiabilityInputs>({
    mortgage: 0,
    loans: 0,
    creditCard: 0,
    otherDebt: 0,
  });

  const [profile, setProfile] = useState<InvestorProfile>({
    riskTolerance: "balanced",
    horizon: "medium",
    goal: "growth",
  });

  const [advice, setAdvice] = useState<AdviceResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isDemo, setIsDemo] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeInputTab, setActiveInputTab] = useState<"finance" | "profile">("finance");
  const [isInputsCollapsed, setIsInputsCollapsed] = useState<boolean>(true);

  // Custom loading text scanning animation
  const [scanStep, setScanStep] = useState<number>(0);
  const scanLabels = [
    "Compiling asset allocation vectors...",
    "Assessing debt-to-equity leverage metrics...",
    "Querying Groq Llama 3.3 financial reasoning core...",
    "Constructing optimal diversification frontiers...",
    "Rendering risk-adjusted growth models...",
  ];

  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setScanStep((prev) => (prev + 1) % scanLabels.length);
    }, 1800);
    return () => clearInterval(interval);
  }, [loading, scanLabels.length]);

  const handleAssetChange = (key: keyof AssetInputs, value: number) => {
    setAssets((prev) => ({ ...prev, [key]: value }));
  };

  const handleLiabilityChange = (key: keyof LiabilityInputs, value: number) => {
    setLiabilities((prev) => ({ ...prev, [key]: value }));
  };

  const totalAssets = Object.values(assets).reduce((sum, v) => sum + v, 0);
  const totalLiabilities = Object.values(liabilities).reduce((sum, v) => sum + v, 0);
  const netWorth = totalAssets - totalLiabilities;

  const handleRunAnalysis = async () => {
    setLoading(true);
    setScanStep(0);
    setErrorMessage(null);
    setAdvice(null);
    setIsDemo(false);

    try {
      const result = await getInvestmentAdvice(assets, liabilities, profile);
      if (result.success && result.data) {
        setAdvice(result.data);
        setIsInputsCollapsed(true); // Collapse the input questionnaire once advice is loaded
        if (result.isDemo) {
          setIsDemo(true);
          setErrorMessage(result.error || null);
        }
      } else {
        setErrorMessage(result.error || "Failed to compile financial profile. Please try again.");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "An unexpected system anomaly occurred.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const renderInputsForm = () => (
    <div className="space-y-6">
      {/* Form Tabs */}
      <div className="flex border-b border-zinc-800 mb-6">
        <button
          onClick={() => setActiveInputTab("finance")}
          className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-all duration-300 cursor-pointer ${activeInputTab === "finance"
            ? "border-emerald-500 text-white"
            : "border-transparent text-zinc-500 hover:text-zinc-300"
            }`}
        >
          1. Assets & Liabilities
        </button>
        <button
          onClick={() => setActiveInputTab("profile")}
          className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-all duration-300 cursor-pointer ${activeInputTab === "profile"
            ? "border-emerald-500 text-white"
            : "border-transparent text-zinc-500 hover:text-zinc-300"
            }`}
        >
          2. Risk & Goals Profile
        </button>
      </div>

      <div className="min-h-[400px]">
        {activeInputTab === "finance" ? (
          <AssetInputForm
            assets={assets}
            onAssetChange={handleAssetChange}
            liabilities={liabilities}
            onLiabilityChange={handleLiabilityChange}
          />
        ) : (
          <RiskGoalSelector profile={profile} onChange={setProfile} />
        )}
      </div>

      {/* Net Worth Quick Calc Bar */}
      <div className="mt-8 pt-6 border-t border-zinc-800/80 flex items-center justify-between text-sm">
        <div>
          <span className="text-zinc-500 block font-medium">Calculated Net Worth</span>
          <span className="text-xl font-bold text-white tracking-tight">
            ${netWorth.toLocaleString()}
          </span>
        </div>
        <button
          type="button"
          disabled={loading || totalAssets === 0}
          onClick={handleRunAnalysis}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${totalAssets === 0
            ? "bg-zinc-800 text-zinc-600 cursor-not-allowed border border-zinc-800/60"
            : "bg-emerald-500 text-black hover:bg-emerald-400 cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] active:scale-95"
            }`}
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-black" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <span>Compile Strategy</span>
              <ArrowRight className="w-4 h-4 text-black" />
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row w-full flex-1 min-h-0 relative overflow-hidden">
      {/* LEFT CONTENT AREA */}
      <div className="flex-1 min-w-0 h-full min-h-0 overflow-hidden flex flex-col">
        {/* 1. INITIAL LOADING STATE */}
        {loading && (
          <div className="flex flex-col items-center justify-center min-h-[500px] max-w-2xl mx-auto w-full rounded-2xl border border-zinc-800 bg-zinc-950/40 p-8 text-center backdrop-blur-xl relative overflow-hidden my-8">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 pointer-events-none" />

            <div className="relative z-10 space-y-6">
              <div className="relative inline-flex items-center justify-center">
                <div className="w-20 h-20 rounded-full border border-emerald-500/20 bg-emerald-500/5 animate-ping absolute" />
                <div className="w-16 h-16 rounded-full border border-emerald-500/40 bg-zinc-900 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.2)] animate-pulse">
                  <BrainCircuit className="w-8 h-8 text-emerald-400" />
                </div>
              </div>

              <div className="space-y-2 max-w-xs mx-auto">
                <h3 className="text-base font-bold text-white font-sans">Aura AI Reasoning</h3>
                <p className="text-xs text-zinc-400 font-medium animate-pulse h-8">
                  {scanLabels[scanStep]}
                </p>
              </div>

              <div className="w-48 h-1 bg-zinc-900 rounded-full mx-auto overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full animate-[loading-bar_10s_infinite_linear] shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
              </div>
            </div>
          </div>
        )}

        {/* 2. INITIAL QUESTIONNAIRE STATE */}
        {!loading && !advice && !errorMessage && (
          <div className="w-full flex-1 min-h-0 p-6 animate-fade-in flex flex-col">
            <div className="flex-1 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-6 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.4)] relative overflow-hidden flex flex-col min-h-0">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
              <div className="flex items-center gap-2 mb-6 border-b border-zinc-850 pb-4 flex-none">
                <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
                  <BrainCircuit className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white tracking-tight">Financial Profile Compiler</h2>
                  <span className="text-[10px] text-zinc-500 block">Answer the questions below to draft your plan</span>
                </div>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto pr-1">
                {renderInputsForm()}
                {/* FOOTER */}
                <footer className="border-t border-zinc-900 bg-zinc-950/20 py-6 text-center text-[10px] text-zinc-600 font-medium mt-12 flex-none">
                  <p>© 2026 AuraWealth AI. All rights reserved. For simulation and informational purposes only.</p>
                </footer>
              </div>
            </div>
          </div>
        )}

        {/* 3. ERROR SCREEN STATE */}
        {!loading && errorMessage && !advice && (
          <div className="max-w-2xl mx-auto w-full px-4 py-8 animate-fade-in">
            <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-500/20 bg-rose-950/10 p-8 text-center backdrop-blur-xl min-h-[400px] relative overflow-hidden">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#18181b_1px,transparent_1px),linear-gradient(to_bottom,#18181b_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] opacity-20 pointer-events-none" />
              <div className="relative z-10 max-w-sm mx-auto space-y-6">
                <div className="w-14 h-14 rounded-2xl border border-rose-500/20 bg-rose-900/10 flex items-center justify-center mx-auto shadow-[0_8px_24px_rgba(0,0,0,0.6)] text-rose-400">
                  <AlertTriangle className="w-6 h-6 animate-pulse" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-white font-sans">Analysis Interrupted</h3>
                  <p className="text-xs text-rose-300 leading-relaxed font-medium">
                    {errorMessage}
                  </p>
                </div>
                <div className="flex gap-4 justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage(null);
                      setAdvice(null);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                  >
                    Edit Profile
                  </button>
                  <button
                    type="button"
                    onClick={handleRunAnalysis}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-rose-500 hover:bg-rose-400 text-black text-xs font-bold rounded-xl transition-all duration-300 shadow-[0_0_15px_rgba(239,68,68,0.2)] active:scale-95 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry Compilation</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. ADVICE REPORT STATE */}
        {!loading && advice && (
          <div className="w-full h-full overflow-y-auto p-6 space-y-8 animate-fade-in min-h-0 flex flex-col">
            {/* Main Grid: Left = Advice Dashboard, Right = Allocation & Charts */}
            <div className="grid gap-8 lg:grid-cols-12 max-w-7xl w-full mx-auto">
              {/* LEFT COLUMN: ADVICE ACTIONS */}
              <div className="lg:col-span-7 flex flex-col">
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-6 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.4)] flex flex-col flex-1">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-6">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-5 h-5 text-emerald-400" />
                      <span className="text-sm font-bold text-white tracking-tight">AI Wealth Optimization Report</span>
                    </div>
                  </div>
                  <AdviceDashboard advice={advice} isDemo={isDemo} />
                </div>
              </div>

              {/* RIGHT COLUMN: CHARTS */}
              <div className="lg:col-span-5 flex flex-col">
                <WealthCharts
                  assets={assets}
                  recommended={advice.recommendedAllocation}
                  years={advice.projectedGrowthYears}
                  recommendedGrowth={advice.projectedGrowthRecommended}
                  standardGrowth={advice.projectedGrowthStandard}
                />
              </div>
            </div>

            {/* QUESTIONNAIRE COLLAPSED SECTION AT THE BOTTOM */}
            <div className="max-w-7xl w-full mx-auto pb-12 flex-none">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-6 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.4)] transition-all duration-300">
                <button
                  type="button"
                  onClick={() => setIsInputsCollapsed(!isInputsCollapsed)}
                  className="w-full flex items-center justify-between font-bold text-white text-base outline-none cursor-pointer text-left"
                >
                  <div className="flex items-center gap-2">
                    <Landmark className="w-5 h-5 text-emerald-400 animate-pulse" />
                    <span>Modify Financial Profile & Re-Run Analysis</span>
                  </div>
                  <div className="p-1 rounded-lg bg-zinc-900 border border-zinc-800/80 text-zinc-400 hover:text-white">
                    {isInputsCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                  </div>
                </button>

                {!isInputsCollapsed && (
                  <div className="mt-8 border-t border-zinc-800/80 pt-8 animate-slide-down">
                    {renderInputsForm()}
                  </div>
                )}
              </div>
            </div>

            {/* FOOTER */}
            <footer className="border-t border-zinc-900 bg-zinc-950/20 py-6 text-center text-[10px] text-zinc-600 font-medium mt-auto flex-none">
              <p>© 2026 AuraWealth AI. All rights reserved. For simulation and informational purposes only.</p>
            </footer>
          </div>
        )}
      </div>

      {/* INTEGRATED SIDEBAR CHAT CONVERSATION SYSTEM */}
      <ChatAssistant
        assets={assets}
        liabilities={liabilities}
        profile={profile}
      />
    </div>
  );
}
