export interface QuestionOption {
  value: string;
  label: string;
  rate_per_sqft?: number;
  multiplier?: number | string; // Can be string or number in seed data (e.g., "1.12" or 1.0)
  tear_off_per_sqft?: number;
}

export interface Question {
  key: string;
  label: string;
  type: 'number' | 'select' | 'boolean';
  unit?: string;
  required?: boolean;
  min?: number;
  max?: number;
  active: boolean;
  options?: QuestionOption[];
}

export interface BusinessInfo {
  name: string;
  region: string;
  currency: string;
}

export interface Modifiers {
  waste_factor: number;
  permit_flat_fee: number;
  range_spread_pct: number;
}

export interface AppConfig {
  config_version: number;
  business: BusinessInfo;
  questions: Question[];
  modifiers: Modifiers;
  webhook_url?: string;
  updated_at?: string;
  updated_by?: string;
}

export interface LeadAnswer {
  [key: string]: string | number | boolean;
}

export interface Lead {
  id: string;
  captured_at: string;
  config_version: number;
  name: string;
  phone: string;
  email: string;
  answers: LeadAnswer;
  estimate_low: number;
  estimate_high: number;
  notes?: string;
}

export interface EstimateResult {
  estimate_low: number;
  estimate_high: number;
  breakdown: {
    effective_area: number;
    base_material_cost: number;
    tear_off_cost: number;
    subtotal: number;
    total_multiplier: number;
    permit_fee: number;
    midpoint_estimate: number;
  };
}

export interface ConfigHistoryEntry {
  id: string;
  config_version: number;
  changed_at: string;
  changed_by: string;
  description: string;
  snapshot: AppConfig;
}
