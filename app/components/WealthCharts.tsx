"use client";

import React, { useState } from "react";
import { AssetInputs, AssetAllocation } from "../types";


interface WealthChartsProps {
  assets: AssetInputs;
  recommended: AssetAllocation;
  years: number[];
  recommendedGrowth: number[];
  standardGrowth: number[];
}

export default function WealthCharts({
  assets,
  recommended,
  years,
  recommendedGrowth,
  standardGrowth,
}: WealthChartsProps) {
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);

  // Compute current allocation percentages
  const totalAssets = Object.values(assets).reduce((sum, v) => sum + v, 0) || 1;
  const currentAllocation = {
    cash: Math.round((assets.liquid / totalAssets) * 100),
    stocks: Math.round(((assets.equities * 0.8 + assets.retirement * 0.7) / totalAssets) * 100),
    bonds: Math.round(((assets.equities * 0.2 + assets.retirement * 0.3) / totalAssets) * 100),
    realEstate: Math.round((assets.realEstate / totalAssets) * 100),
    alternatives: Math.round(((assets.crypto + assets.alternatives) / totalAssets) * 100),
  };

  const categories: { key: keyof AssetAllocation; label: string; color: string; hoverColor: string }[] = [
    { key: "cash", label: "Cash / Savings", color: "bg-blue-500", hoverColor: "hover:bg-blue-400" },
    { key: "stocks", label: "Equities / Stocks", color: "bg-emerald-500", hoverColor: "hover:bg-emerald-400" },
    { key: "bonds", label: "Fixed Income / Bonds", color: "bg-cyan-500", hoverColor: "hover:bg-cyan-400" },
    { key: "realEstate", label: "Real Estate", color: "bg-amber-500", hoverColor: "hover:bg-amber-400" },
    { key: "alternatives", label: "Alternatives / Crypto", color: "bg-rose-500", hoverColor: "hover:bg-rose-400" },
  ];

  // SVG dimensions for growth chart
  const svgWidth = 600;
  const svgHeight = 280;
  const paddingLeft = 65;
  const paddingRight = 20;
  const paddingTop = 30;
  const paddingBottom = 40;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  // Find boundaries for scaling
  const allGrowthValues = [...recommendedGrowth, ...standardGrowth];
  const maxVal = Math.max(...allGrowthValues, 1000) * 1.1; // 10% headroom
  const minVal = Math.min(...allGrowthValues, 0) * 0.9; // 10% floor

  const getX = (index: number) => {
    return paddingLeft + (index / (years.length - 1)) * chartWidth;
  };

  const getY = (val: number) => {
    const scale = (val - minVal) / (maxVal - minVal);
    return paddingTop + chartHeight - scale * chartHeight;
  };

  // Generate SVG paths
  const generateLinePath = (data: number[]) => {
    return data
      .map((val, idx) => `${idx === 0 ? "M" : "L"} ${getX(idx)} ${getY(val)}`)
      .join(" ");
  };

  const generateAreaPath = (data: number[]) => {
    const linePath = generateLinePath(data);
    return `${linePath} L ${getX(data.length - 1)} ${getY(minVal)} L ${getX(0)} ${getY(minVal)} Z`;
  };

  const recommendedLine = generateLinePath(recommendedGrowth);
  const recommendedArea = generateAreaPath(recommendedGrowth);
  const standardLine = generateLinePath(standardGrowth);
  const standardArea = generateAreaPath(standardGrowth);

  // Y-axis ticks
  const yTicks = 4;
  const tickValues = Array.from({ length: yTicks + 1 }, (_, i) => {
    return minVal + (i / yTicks) * (maxVal - minVal);
  });

  const formatCurrency = (val: number) => {
    if (Math.abs(val) >= 1000000) {
      return `$${(val / 1000000).toFixed(1)}M`;
    }
    if (Math.abs(val) >= 1000) {
      return `$${(val / 1000).toFixed(0)}k`;
    }
    return `$${val}`;
  };

  return (
    <div className="space-y-8">
      {/* SECTION 1: ALLOCATION COMPARISON */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950/40 p-6 backdrop-blur-md">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-semibold text-white">Asset Allocation Comparison</h3>
            <p className="text-xs text-zinc-500">Current vs. Recommended portfolio weights</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-zinc-400">
              <span className="w-3 h-3 rounded bg-zinc-600 block" />
              <span>Current</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="w-3 h-3 rounded bg-emerald-500 block" />
              <span>Recommended</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {categories.map((cat) => {
            const currentVal = currentAllocation[cat.key];
            const recommendedVal = recommended[cat.key] ?? 0;

            return (
              <div key={cat.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-zinc-300">{cat.label}</span>
                  <div className="space-x-3 text-right">
                    <span className="text-zinc-500">Current: {currentVal}%</span>
                    <span className="text-emerald-400 font-semibold">AI: {recommendedVal}%</span>
                  </div>
                </div>

                {/* Visual side-by-side bar */}
                <div className="h-6 w-full rounded-lg bg-zinc-900/50 overflow-hidden flex flex-col justify-center gap-1 px-1 border border-zinc-900">
                  {/* Current Bar */}
                  <div className="h-1.5 flex items-center">
                    <div
                      style={{ width: `${Math.max(2, currentVal)}%` }}
                      className="h-full bg-zinc-600 rounded-full transition-all duration-1000 ease-out"
                    />
                  </div>
                  {/* Recommended Bar */}
                  <div className="h-1.5 flex items-center">
                    <div
                      style={{ width: `${Math.max(2, recommendedVal)}%` }}
                      className={`h-full ${cat.color} rounded-full transition-all duration-1000 ease-out shadow-[0_0_8px_rgba(16,185,129,0.2)]`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: 10-YEAR PROJECTED WEALTH */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950/40 p-6 backdrop-blur-md">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-white">10-Year Wealth Projection</h3>
          <p className="text-xs text-zinc-500">
            Comparing current trajectory (with debts/fees) against AI-optimized strategy
          </p>
        </div>

        {/* SVG Chart */}
        <div className="relative w-full overflow-hidden">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-auto text-zinc-500 font-sans"
          >
            <defs>
              <linearGradient id="recommendedGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="standardGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#71717a" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#71717a" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal Gridlines */}
            {tickValues.map((tick, idx) => {
              const y = getY(tick);
              return (
                <g key={idx}>
                  <line
                    x1={paddingLeft}
                    y1={y}
                    x2={svgWidth - paddingRight}
                    y2={y}
                    stroke="#27272a"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={paddingLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="text-[10px] fill-zinc-500 font-medium"
                  >
                    {formatCurrency(tick)}
                  </text>
                </g>
              );
            })}

            {/* X-axis labels */}
            {years.map((year, idx) => {
              const x = getX(idx);
              return (
                <text
                  key={idx}
                  x={x}
                  y={svgHeight - paddingBottom + 20}
                  textAnchor="middle"
                  className="text-[10px] fill-zinc-500 font-medium"
                >
                  Yr {year}
                </text>
              );
            })}

            {/* Areas */}
            <path d={standardArea} fill="url(#standardGrad)" />
            <path d={recommendedArea} fill="url(#recommendedGrad)" />

            {/* Lines */}
            <path
              d={standardLine}
              fill="none"
              stroke="#52525b"
              strokeWidth="2"
              strokeDasharray="2 2"
              className="transition-all duration-1000"
            />
            <path
              d={recommendedLine}
              fill="none"
              stroke="#10b981"
              strokeWidth="3"
              className="transition-all duration-1000 drop-shadow-[0_2px_8px_rgba(16,185,129,0.3)]"
            />

            {/* Interactive Overlay & Tooltips */}
            {years.map((year, idx) => {
              const x = getX(idx);
              const isHovered = hoveredYear === idx;

              return (
                <g key={idx}>
                  {/* Hover detector column */}
                  <rect
                    x={x - chartWidth / (years.length - 1) / 2}
                    y={paddingTop}
                    width={chartWidth / (years.length - 1)}
                    height={chartHeight}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredYear(idx)}
                    onMouseLeave={() => setHoveredYear(null)}
                  />

                  {isHovered && (
                    <>
                      {/* Vertical line indicator */}
                      <line
                        x1={x}
                        y1={paddingTop}
                        x2={x}
                        y2={svgHeight - paddingBottom}
                        stroke="#3f3f46"
                        strokeWidth="1.5"
                      />

                      {/* Standard Value Dot */}
                      <circle
                        cx={x}
                        cy={getY(standardGrowth[idx])}
                        r="5"
                        fill="#52525b"
                        stroke="#09090b"
                        strokeWidth="2"
                      />

                      {/* Recommended Value Dot */}
                      <circle
                        cx={x}
                        cy={getY(recommendedGrowth[idx])}
                        r="6"
                        fill="#10b981"
                        stroke="#09090b"
                        strokeWidth="2"
                        className="drop-shadow-[0_0_6px_rgba(16,185,129,0.8)]"
                      />
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Dynamic Tooltip values */}
        <div className="mt-4 flex items-center justify-between border-t border-zinc-800/60 pt-4 text-xs">
          <div>
            <span className="text-zinc-500 font-medium block">Projection Timeline</span>
            <span className="text-white font-semibold text-sm">
              {hoveredYear !== null ? `Year ${years[hoveredYear]}` : "Hover chart to inspect details"}
            </span>
          </div>
          <div className="flex gap-6">
            <div>
              <span className="text-zinc-500 font-medium block">Current Path</span>
              <span className="text-zinc-400 font-bold text-sm">
                {hoveredYear !== null ? `$${standardGrowth[hoveredYear].toLocaleString()}` : "—"}
              </span>
            </div>
            <div>
              <span className="text-emerald-500/80 font-medium block">AI Optimized</span>
              <span className="text-emerald-400 font-bold text-sm">
                {hoveredYear !== null ? `$${recommendedGrowth[hoveredYear].toLocaleString()}` : "—"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
