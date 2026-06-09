import React from "react";
import AuraWealthAdvisor from "./components/AuraWealthAdvisor";
import { Coins, Shield } from "lucide-react";

export default function Home() {

  return (
    <div className="h-screen bg-zinc-950 text-white font-sans selection:bg-emerald-500 selection:text-black flex flex-col overflow-hidden">
      {/* HEADER SECTION */}
      <header className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-50 flex-none">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.3)]">
              <Coins className="w-4 h-4 text-black font-extrabold" />
            </div>
            <div>
              <span className="font-extrabold tracking-tight text-white block text-sm sm:text-base">
                INVESTO WEALTH <span className="text-emerald-400 font-bold font-mono text-xs">AI</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-zinc-400 bg-zinc-900/60 border border-zinc-800/80 px-3 py-1.5 rounded-full">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>Broker-Grade Ai</span>
            </span>
          </div>
        </div>
      </header>

      {/* MAIN APPLICATION CONTAINER */}
      <main className="flex-1 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.07),rgba(0,0,0,0))] overflow-hidden flex flex-col">
        {/* INTEGRATED INTERACTIVE SYSTEM */}
        <AuraWealthAdvisor />
      </main>
    </div>
  );
}
