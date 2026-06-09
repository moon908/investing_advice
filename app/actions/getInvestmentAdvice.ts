"use server";

import { AdviceResponse, AssetInputs, LiabilityInputs, InvestorProfile, AssetAllocation, InvestmentStrategy } from "../types";

export async function getInvestmentAdvice(
  assets: AssetInputs,
  liabilities: LiabilityInputs,
  profile: InvestorProfile
): Promise<{ success: boolean; data?: AdviceResponse; error?: string; isDemo?: boolean }> {
  // Ensure numeric values
  const rawAssets: AssetInputs = {
    liquid: Number(assets.liquid) || 0,
    equities: Number(assets.equities) || 0,
    realEstate: Number(assets.realEstate) || 0,
    crypto: Number(assets.crypto) || 0,
    alternatives: Number(assets.alternatives) || 0,
    retirement: Number(assets.retirement) || 0,
  };

  const rawLiabilities: LiabilityInputs = {
    mortgage: Number(liabilities.mortgage) || 0,
    loans: Number(liabilities.loans) || 0,
    creditCard: Number(liabilities.creditCard) || 0,
    otherDebt: Number(liabilities.otherDebt) || 0,
  };

  const totalAssets = Object.values(rawAssets).reduce((sum, v) => sum + v, 0);
  const totalLiabilities = Object.values(rawLiabilities).reduce((sum, v) => sum + v, 0);
  const netWorth = totalAssets - totalLiabilities;

  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    const demoData = generateFallbackDemoData(netWorth, totalAssets, totalLiabilities, rawAssets, rawLiabilities, profile);
    return {
      success: true,
      data: demoData,
      isDemo: true,
      error: "Groq API Key not configured. Configure GROQ_API_KEY in .env.local for live AI recommendations.",
    };
  }

  // Construct structured prompt for the LLM
  const prompt = `
  You are AuraWealth AI, an elite, broker-grade artificial intelligence wealth advisor.
  Analyze the following client financial profile and provide high-fidelity, customized investment advice.
  
  --- CLIENT FINANCIAL PROFILE ---
  Total Assets: $${totalAssets.toLocaleString()}
  Asset Breakdown:
  - Cash / Liquid Savings: $${rawAssets.liquid.toLocaleString()}
  - Equities (Stocks, Bonds, Mutual Funds, ETFs): $${rawAssets.equities.toLocaleString()}
  - Real Estate / Hard Assets: $${rawAssets.realEstate.toLocaleString()}
  - Digital / Crypto Assets: $${rawAssets.crypto.toLocaleString()}
  - Alternative Assets (Gold, Commodities, PE/VC): $${rawAssets.alternatives.toLocaleString()}
  - Retirement Accounts (401k, IRA): $${rawAssets.retirement.toLocaleString()}
  
  Total Liabilities: $${totalLiabilities.toLocaleString()}
  Liability Breakdown:
  - Mortgage: $${rawLiabilities.mortgage.toLocaleString()}
  - Loans (Student, Auto, Personal): $${rawLiabilities.loans.toLocaleString()}
  - Credit Card Debt: $${rawLiabilities.creditCard.toLocaleString()}
  - Other Debts: $${rawLiabilities.otherDebt.toLocaleString()}
  
  Client Preferences:
  - Risk Tolerance: ${profile.riskTolerance.toUpperCase()}
  - Time Horizon: ${profile.horizon.toUpperCase()} term
  - Primary Goal: ${profile.goal.toUpperCase()}
  
  --- INSTRUCTIONS ---
  Respond strictly with a JSON object. Ensure the recommendedAllocation elements (cash, stocks, bonds, realestate, alternatives) sum up to exactly 100.
  
  Your response must conform EXACTLY to the following typescript-like structure:
  {
    "diversificationScore": number (0 to 100),
    "financialHealthBadge": string ("Excellent" | "Strong" | "Stable" | "Fragile" | "Needs Attention"),
    "netWorthSummary": string (1-2 sentences summarizing their current net worth, major positive drivers, and primary risks like credit card debt or low liquidity),
    "allocationAnalysis": string (2-3 sentences assessing their current asset allocation against their stated goals and risk tolerance),
    "recommendedAllocation": {
      "cash": number (percentage 0-100),
      "stocks": number (percentage 0-100),
      "bonds": number (percentage 0-100),
      "realEstate": number (percentage 0-100),
      "alternatives": number (percentage 0-100)
    },
    "strategies": [
      {
        "title": string,
        "category": string,
        "description": string,
        "impact": "High" | "Medium" | "Low",
        "risk": "Low" | "Medium" | "High",
        "steps": string[]
      }
    ],
    "taxEfficiencyTips": string[] (2-3 concrete tax optimization strategies based on their portfolio)
  }
  `;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: "You are a professional wealth advisor. Respond strictly with JSON format. Do not write any explanations outside of the JSON.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        response_format: { type: "json_object" },
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      throw new Error(`Groq API returned status code ${response.status}`);
    }

    const resJson = await response.json();
    const parsedData = JSON.parse(resJson.choices[0].message.content);

    // Compute growth curves programmatically for high mathematical precision
    const growthProjections = calculateGrowthProjections(
      netWorth,
      rawAssets,
      rawLiabilities,
      profile
    );

    const advice: AdviceResponse = {
      netWorth,
      totalAssets,
      totalLiabilities,
      diversificationScore: parsedData.diversificationScore || 50,
      financialHealthBadge: parsedData.financialHealthBadge || "Stable",
      netWorthSummary: parsedData.netWorthSummary || "",
      allocationAnalysis: parsedData.allocationAnalysis || "",
      strategies: parsedData.strategies || [],
      recommendedAllocation: parsedData.recommendedAllocation || { cash: 20, stocks: 40, bonds: 20, realEstate: 10, alternatives: 10 },
      taxEfficiencyTips: parsedData.taxEfficiencyTips || [],
      ...growthProjections,
    };

    return {
      success: true,
      data: advice,
    };
  } catch (error) {
    console.error("Error fetching AI advice from Groq:", error);
    const errMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    const demoData = generateFallbackDemoData(netWorth, totalAssets, totalLiabilities, rawAssets, rawLiabilities, profile);
    return {
      success: true,
      data: demoData,
      isDemo: true,
      error: errMessage,
    };
  }
}

function generateFallbackDemoData(
  netWorth: number,
  totalAssets: number,
  totalLiabilities: number,
  rawAssets: AssetInputs,
  rawLiabilities: LiabilityInputs,
  profile: InvestorProfile
): AdviceResponse {
  const fallbackRecommendedAllocation = getFallbackAllocation(profile.riskTolerance);
  const demoProjections = calculateGrowthProjections(
    netWorth,
    rawAssets,
    rawLiabilities,
    profile
  );

  return {
    netWorth,
    totalAssets,
    totalLiabilities,
    diversificationScore: Math.round(55 + Math.random() * 30),
    financialHealthBadge: netWorth > 100000 ? "Strong" : netWorth > 20000 ? "Stable" : "Fragile",
    netWorthSummary: `Based on your assets of $${totalAssets.toLocaleString()} and liabilities of $${totalLiabilities.toLocaleString()}, you have a net worth of $${netWorth.toLocaleString()}. Pay close attention to optimizing cash allocations and minimizing outstanding debts.`,
    allocationAnalysis: `Your current distribution does not fully align with your ${profile.riskTolerance} risk profile. Rebalancing towards a more diversified framework is recommended to achieve your target goal of ${profile.goal}.`,
    strategies: getFallbackStrategies(profile, rawLiabilities),
    recommendedAllocation: fallbackRecommendedAllocation,
    taxEfficiencyTips: [
      "Leverage tax-advantaged retirement vehicles (401k/IRA) to reduce your adjusted gross income.",
      "Consider municipal bonds or tax-managed index funds for non-retirement asset segments.",
      "Utilize tax-loss harvesting periodically to offset capital gains in tax years."
    ],
    ...demoProjections,
  };
}

// Programmatic math helper for high fidelity growth projections
function calculateGrowthProjections(
  netWorth: number,
  assets: AssetInputs,
  liabilities: LiabilityInputs,
  profile: InvestorProfile
) {
  const years = Array.from({ length: 10 }, (_, i) => i + 1);
  
  // Calculate current blended return rate based on current assets
  const totalAssets = Object.values(assets).reduce((sum, v) => sum + v, 0);
  let currentBlendedRate = 0.05; // Default 5%
  
  if (totalAssets > 0) {
    const cashWeight = assets.liquid / totalAssets;
    const equityWeight = assets.equities / totalAssets;
    const realEstateWeight = assets.realEstate / totalAssets;
    const cryptoWeight = assets.crypto / totalAssets;
    const alternativesWeight = assets.alternatives / totalAssets;
    const retirementWeight = assets.retirement / totalAssets;
    
    currentBlendedRate = 
      cashWeight * 0.04 +         // Savings yield
      equityWeight * 0.075 +       // Equities yield
      realEstateWeight * 0.055 +   // Real estate appreciation
      cryptoWeight * 0.12 +        // High risk crypto return
      alternativesWeight * 0.07 +  // Alternative assets return
      retirementWeight * 0.065;    // Balanced retirement return
  }
  
  // Adjust current return down if liabilities are significant
  if (liabilities.creditCard > 0 || liabilities.loans > 0) {
    const debtRatio = (liabilities.creditCard + liabilities.loans) / (totalAssets || 1);
    currentBlendedRate = Math.max(0.01, currentBlendedRate - debtRatio * 0.1); // High interest debt drags down wealth
  }

  // Calculate recommended rate based on risk tolerance profile
  let recommendedRate = 0.065; // Moderate baseline
  switch (profile.riskTolerance) {
    case "conservative":
      recommendedRate = 0.048;
      break;
    case "moderate":
      recommendedRate = 0.062;
      break;
    case "balanced":
      recommendedRate = 0.075;
      break;
    case "aggressive":
      recommendedRate = 0.092;
      break;
    case "hyper-aggressive":
      recommendedRate = 0.115;
      break;
  }

  // Calculate growth over 10 years
  const projectedGrowthStandard: number[] = [];
  const projectedGrowthRecommended: number[] = [];
  
  let currentNWStandard = netWorth;
  let currentNWRecommended = netWorth;

  // Let's assume standard annual addition is 5% of assets
  const annualSavings = Math.max(2000, totalAssets * 0.05);

  for (let year = 1; year <= 10; year++) {
    // Standard growth: current rate, standard compound interest
    // Plus a portion of standard savings addition
    currentNWStandard = currentNWStandard * (1 + currentBlendedRate) + annualSavings;
    projectedGrowthStandard.push(Math.round(currentNWStandard));

    // Recommended growth: optimized rates, paying off high-interest debt early
    // Paying off credit cards yields a guaranteed return of ~20% drag reduction
    if (year === 1 && liabilities.creditCard > 0) {
      // Direct optimization: paying debt
      currentNWRecommended = currentNWRecommended * (1 + recommendedRate) + annualSavings + (liabilities.creditCard * 0.15);
    } else {
      currentNWRecommended = currentNWRecommended * (1 + recommendedRate) + annualSavings;
    }
    projectedGrowthRecommended.push(Math.round(currentNWRecommended));
  }

  return {
    projectedGrowthYears: years,
    projectedGrowthRecommended,
    projectedGrowthStandard,
  };
}

// Fallback helpers for fallback demo data
function getFallbackAllocation(risk: string): AssetAllocation {
  switch (risk) {
    case "conservative":
      return { cash: 35, stocks: 20, bonds: 40, realEstate: 5, alternatives: 0 };
    case "moderate":
      return { cash: 20, stocks: 40, bonds: 25, realEstate: 10, alternatives: 5 };
    case "balanced":
      return { cash: 10, stocks: 50, bonds: 20, realEstate: 10, alternatives: 10 };
    case "aggressive":
      return { cash: 5, stocks: 65, bonds: 10, realEstate: 10, alternatives: 10 };
    case "hyper-aggressive":
      return { cash: 5, stocks: 70, bonds: 5, realEstate: 5, alternatives: 15 };
    default:
      return { cash: 15, stocks: 45, bonds: 20, realEstate: 10, alternatives: 10 };
  }
}

function getFallbackStrategies(
  profile: InvestorProfile,
  liabilities: LiabilityInputs
): InvestmentStrategy[] {
  const strategies: InvestmentStrategy[] = [];

  if (liabilities.creditCard > 2000) {
    strategies.push({
      title: "Aggressive Credit Card Debt Reduction",
      category: "Debt Management",
      description: "Pay down credit card balances immediately. This offers a guaranteed return equal to the high interest rate (18-25%) charged by card issuers.",
      impact: "High",
      risk: "Low",
      steps: [
        "Focus all surplus cash on card balances starting with the highest interest rate (Avalanche method).",
        "Temporarily pause non-matching retirement contributions to direct cash flow to high-interest debt."
      ]
    });
  }

  strategies.push({
    title: `Transition to a ${profile.riskTolerance.toUpperCase()} Portfolio`,
    category: "Portfolio Rebalancing",
    description: `Reallocate current holdings to match a ${profile.riskTolerance} profile, aligning assets with your goal of ${profile.goal}.`,
    impact: "High",
    risk: "Medium",
    steps: [
      "Gradually reallocate raw capital towards low-fee index ETFs matching your recommended weights.",
      "Automate monthly contributions to maintain this asset allocation dynamically."
    ]
  });

  if (profile.horizon === "long") {
    strategies.push({
      title: "Maximize Retirement Account Limits",
      category: "Tax Optimization",
      description: "Take full advantage of tax-deferred or tax-free compounding inside 401(k) and IRA structures.",
      impact: "Medium",
      risk: "Low",
      steps: [
        "Contribute at least up to your employer matching ceiling in your company 401(k).",
        "Open and max out a Roth IRA or Traditional IRA for tax-advantaged growth."
      ]
    });
  } else {
    strategies.push({
      title: "High-Yield Liquid Capital Allocation",
      category: "Liquidity Management",
      description: "Ensure your short-to-medium term cash is earning risk-free market yields rather than sitting in zero-interest checking accounts.",
      impact: "Medium",
      risk: "Low",
      steps: [
        "Establish an emergency fund of 3-6 months in a High-Yield Savings Account (HYSA).",
        "Utilize Short-term Treasury Bills or money market funds for capital preservation."
      ]
    });
  }

  return strategies;
}
