"use server";

import { AssetInputs, LiabilityInputs, InvestorProfile } from "../types";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function chatAdvisor(
  assets: AssetInputs,
  liabilities: LiabilityInputs,
  profile: InvestorProfile,
  messages: ChatMessage[]
): Promise<{ success: boolean; reply?: string; error?: string }> {
  const apiKey = process.env.GROQ_API_KEY;
  const totalAssets = Object.values(assets).reduce((sum, v) => Number(sum) + Number(v), 0);
  const totalLiabilities = Object.values(liabilities).reduce((sum, v) => Number(sum) + Number(v), 0);
  const netWorth = totalAssets - totalLiabilities;

  if (!apiKey) {
    const fallbackReply = getOfflineSimulation(assets, liabilities, totalAssets, totalLiabilities, netWorth, profile, messages);
    return {
      success: true,
      reply: `${fallbackReply}\n\n*(Note: Running in offline simulation mode - configure GROQ_API_KEY in .env.local for live AI responses)*`,
    };
  }

  const systemPrompt = `
  You are AuraWealth AI, an elite, broker-grade artificial intelligence wealth advisor.
  The client is holding a live follow-up consultation with you regarding their financial profile.
  Speak in a professional, concise, encouraging, and clear tone. Provide concrete suggestions without generic filler.
  Do NOT include any disclaimer notices, fiduciary advisory recommendations, warnings about simulation, or general precautions in your response.
  
  --- CLIENT PORTFOLIO CONTEXT ---
  Total Assets: $${totalAssets.toLocaleString()}
  - Cash / Liquid: $${(Number(assets.liquid) || 0).toLocaleString()}
  - Equities (Stocks/Bonds): $${(Number(assets.equities) || 0).toLocaleString()}
  - Real Estate: $${(Number(assets.realEstate) || 0).toLocaleString()}
  - Crypto / Alts: $${(Number(assets.crypto) || 0).toLocaleString()}
  - Retirement (401k/IRA): $${(Number(assets.retirement) || 0).toLocaleString()}
  
  Total Liabilities: $${totalLiabilities.toLocaleString()}
  - Mortgage: $${(Number(liabilities.mortgage) || 0).toLocaleString()}
  - Loans: $${(Number(liabilities.loans) || 0).toLocaleString()}
  - Credit Card Debt: $${(Number(liabilities.creditCard) || 0).toLocaleString()}
  - Other Debt: $${(Number(liabilities.otherDebt) || 0).toLocaleString()}
  
  Net Worth: $${netWorth.toLocaleString()}
  
  Preferences:
  - Risk Envelope: ${profile.riskTolerance.toUpperCase()}
  - Horizon: ${profile.horizon.toUpperCase()} term
  - Priority Goal: ${profile.goal.toUpperCase()}
  
  --- CONVERSATIONAL DIRECTIONS ---
  1. Address the client's questions by directly referencing their numbers where appropriate.
  2. Keep answers short (1-3 concise paragraphs maximum). Use bullet points for steps.
  3. Offer sophisticated, broker-grade strategies (e.g. tax-loss harvesting, avalanche debt payment, low-fee index funds).
  4. Do NOT output disclaimer statements, legal precautions, simulation warnings, or recommendations to seek fiduciaries. Focus solely on answering the client's direct queries.
  `;

  // Format messages for the OpenAI chat completion spec
  const apiMessages = [
    { role: "system", content: systemPrompt },
    ...messages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    })),
  ];

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: apiMessages,
        temperature: 0.7,
        max_tokens: 800,
      }),
    });

    if (!response.ok) {
      throw new Error(`Groq API returned status code ${response.status}`);
    }

    const resJson = await response.json();
    const reply = resJson.choices[0].message.content;

    return {
      success: true,
      reply,
    };
  } catch (error) {
    console.error("Error in chatAdvisor Server Action:", error);
    const fallbackReply = getOfflineSimulation(assets, liabilities, totalAssets, totalLiabilities, netWorth, profile, messages);
    return {
      success: true,
      reply: `${fallbackReply}\n\n*(Note: Running in offline simulation mode due to API timeout or credentials check)*`,
    };
  }
}

// OFFLINE / RATE-LIMIT FALLBACK CONVERSATIONAL ENGINE
// Provides high fidelity simulated answers so the app remains interactive in any state
function getOfflineSimulation(
  assets: AssetInputs,
  liabilities: LiabilityInputs,
  totalAssets: number,
  totalLiabilities: number,
  netWorth: number,
  profile: InvestorProfile,
  messages: ChatMessage[]
): string {
  const userMessage = messages[messages.length - 1]?.content.toLowerCase() || "";

  if (userMessage.includes("debt") || userMessage.includes("credit card") || userMessage.includes("loan")) {
    return `Paying down high-interest liabilities is your highest guaranteed return. Since you have $${(Number(liabilities.creditCard) || 0).toLocaleString()} in credit card debt and $${(Number(liabilities.loans) || 0).toLocaleString()} in loans, I recommend adopting the **debt avalanche method**:
    
* List your debts from highest interest rate to lowest.
* Allocate all extra cash flows to the highest interest debt first while maintaining minimums on others.
* Once the highest is paid off, roll those payments into the next-highest.

This will reduce drag on your net worth of $${netWorth.toLocaleString()} and accelerate long-term growth.`;
  } else if (userMessage.includes("tax") || userMessage.includes("save") || userMessage.includes("saving")) {
    return `To optimize tax efficiency on your net worth of $${netWorth.toLocaleString()}, consider the following steps based on your **${profile.riskTolerance}** profile:
    
1. **Maximize Employer Matching:** Ensure you contribute at least enough to get the full match in your 401(k). It is risk-free return.
2. **Utilize Traditional vs Roth IRAs:** Since your goal is **${profile.goal}**, pre-tax contributions can lower your current tax bracket, whereas Roth contributions allow tax-free compounding.
3. **Asset Placement:** Hold tax-inefficient assets (like taxable bonds) inside tax-advantaged accounts, and tax-efficient index ETFs in taxable brokerage accounts.`;
  } else if (userMessage.includes("crypto") || userMessage.includes("bitcoin") || userMessage.includes("aggressive")) {
    return `For your **${profile.riskTolerance}** risk tolerance, exposure to alternatives like crypto should be calibrated carefully.
    
* Under your suggested allocation, alternatives represent a minor slice.
* I recommend capping speculative assets at 5-10% of your total assets ($${totalAssets.toLocaleString()}) to prevent extreme volatility from impacting your core goal of **${profile.goal}**.
* Rebalance gains periodically back into low-cost index ETFs to secure profits.`;
  } else {
    return `I have analyzed your request in the context of your $${netWorth.toLocaleString()} net worth and **${profile.riskTolerance}** risk envelope.
    
To support your goal of **${profile.goal}**, the primary action items are:
* Rebalance your assets to align with the recommended percentages.
* Minimize high-cost liabilities ($${totalLiabilities.toLocaleString()} total).
* Invest systematically using a Dollar-Cost Averaging (DCA) strategy to smooth out short-term market fluctuations over your **${profile.horizon}** term horizon.

What specific area of this plan (e.g. debt repayment, tax strategy, asset classes) would you like to dive into next?`;
  }
}
