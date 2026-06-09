export interface AssetInputs {
  liquid: number;
  equities: number;
  realEstate: number;
  crypto: number;
  alternatives: number;
  retirement: number;
}

export interface LiabilityInputs {
  mortgage: number;
  loans: number;
  creditCard: number;
  otherDebt: number;
}

export type RiskTolerance = 'conservative' | 'moderate' | 'balanced' | 'aggressive' | 'hyper-aggressive';
export type InvestmentHorizon = 'short' | 'medium' | 'long';
export type InvestmentGoal = 'retirement' | 'growth' | 'income' | 'preservation';

export interface InvestorProfile {
  riskTolerance: RiskTolerance;
  horizon: InvestmentHorizon;
  goal: InvestmentGoal;
}

export interface InvestmentStrategy {
  title: string;
  category: string;
  description: string;
  impact: 'High' | 'Medium' | 'Low';
  risk: 'Low' | 'Medium' | 'High';
  steps: string[];
}

export interface AssetAllocation {
  cash: number;
  stocks: number;
  bonds: number;
  realEstate: number;
  alternatives: number;
}

export interface AdviceResponse {
  netWorth: number;
  totalAssets: number;
  totalLiabilities: number;
  diversificationScore: number;
  financialHealthBadge: string;
  netWorthSummary: string;
  allocationAnalysis: string;
  strategies: InvestmentStrategy[];
  recommendedAllocation: AssetAllocation;
  taxEfficiencyTips: string[];
  projectedGrowthYears: number[];
  projectedGrowthRecommended: number[];
  projectedGrowthStandard: number[];
}
