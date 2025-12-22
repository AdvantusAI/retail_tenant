/**
 * Shared types for Supply Planning services
 *
 * These types are used across calculator, risk assessment, and supply planning components
 */

import { ProductionBatch } from '../../types';

/**
 * Supply signals from suppliers/manufacturing
 */
export interface SupplySignals {
  leadTimeDays: number;
  moq: number;
  capacityFlag: boolean;
  maxCapacity?: number;
  currentUtilization?: number;
}

/**
 * Forecast data point
 */
export interface ForecastPoint {
  date: string;
  value: number;
}

/**
 * Parameters for calculating production batches
 */
export interface BatchCalculationParams {
  totalNeeded: number;
  moq: number;
  launchDate: Date;
  leadTimeDays: number;
}

/**
 * Parameters for new product supply plan
 */
export interface NewProductPlanParams {
  demandForecast: ForecastPoint[];
  supplySignals: SupplySignals;
  launchDate: Date;
}

/**
 * Parameters for product replacement supply plan
 */
export interface ReplacementPlanParams {
  demandForecast: ForecastPoint[];
  supplySignals: SupplySignals;
  availableInventory: number;
  launchDate: Date;
  overlapWeeks: number;
  replacedProductId: string;
  replacedProductName: string;
}

/**
 * Inventory utilization metrics
 */
export interface InventoryUtilization {
  availableFromReplaced: number;
  utilizationPct: number;
  avoidedOverstock: number;
  transferCost: number;
}

/**
 * Phase-out plan point for replaced product
 */
export interface PhaseOutPoint {
  date: string;
  value: number;
}

/**
 * Transition plan for product replacement
 */
export interface TransitionPlan {
  overlapWeeks: number;
  inventoryTransfer: boolean;
  salesDown: PhaseOutPoint[];
}

/**
 * Replaced product details
 */
export interface ReplacedProductDetails {
  productId: string;
  name: string;
  currentInventory: number;
  plannedPhaseOutDate: string;
  transitionPlan: TransitionPlan;
}

/**
 * Supply recommendation output
 */
export interface SupplyRecommendation {
  totalQuantityNeeded: number;
  productionSchedule: ProductionBatch[];
  inventoryUtilization?: InventoryUtilization;
  warnings: string[];
}

/**
 * Risk types
 */
export type RiskType = 'capacity' | 'inventory' | 'timeline' | 'demand';

/**
 * Risk severity levels
 */
export type RiskSeverity = 'low' | 'medium' | 'high';

/**
 * Individual risk assessment
 */
export interface Risk {
  type: RiskType;
  severity: RiskSeverity;
  description: string;
  mitigation: string;
}

/**
 * Overall risk assessment
 */
export interface RiskAssessment {
  overallRisk: RiskSeverity;
  risks: Risk[];
}

/**
 * Parameters for risk assessment
 */
export interface RiskAssessmentParams {
  supplySignals: SupplySignals;
  batches: ProductionBatch[];
  launchDate: Date;
  availableInventory?: number;
  totalDemand: number;
}

/**
 * Complete supply plan result
 */
export interface SupplyPlanResult {
  scenario: 'new_product' | 'product_replacement';
  replacedProduct?: ReplacedProductDetails;
  demandForecast: ForecastPoint[];
  supplyRecommendation: SupplyRecommendation;
  riskAssessment: RiskAssessment;
}
