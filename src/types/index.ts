export interface SKU {
  sysId?: string;
  id: string;
  name: string;
  category: string;
  cogs: number;
  price: number;
  margin: number;
  riskScore: number;
  primaryCommodity: string;
  status: 'safe' | 'watch' | 'critical';
}

export interface Signal {
  id: string;
  source: string;
  sourceUrl?: string;
  type: 'commodity' | 'tariff' | 'labor' | 'sentiment';
  message: string;
  impact: 'low' | 'medium' | 'high';
  timestamp: string;
  changePercent: number;
  commodity?: string;
}

export interface ActionLog {
  id: string;
  trigger: string;
  action: string;
  status: 'pending' | 'in-progress' | 'completed';
  timestamp: string;
  affectedSKUs: number;
}

export interface KPI {
  label: string;
  value: string;
  change: number;
  trend: 'up' | 'down';
}

export interface ProductIdeaFormInput {
  sector: string;
  purpose: string;
  problemStatement: string;
}

export interface ProductIdeaRiskResult {
  riskScore: number; // e.g., 0-100
  summary: string; // text feedback
}