/**
 * Supply Planning Risk Assessment Service
 *
 * Pure business logic for assessing risks in supply planning scenarios.
 * Evaluates capacity constraints, inventory risks, timeline issues, etc.
 */

import { ProductionBatch } from '../../types';
import { RISK_THRESHOLDS } from '../config/static-data';
import {
  Risk,
  RiskAssessment,
  RiskSeverity,
  RiskAssessmentParams,
  SupplySignals,
} from './types';

/**
 * Risk Assessor - Evaluates risks in supply planning
 */
export class RiskAssessor {
  /**
   * Assess risks for new product launch
   *
   * @param supplySignals - Supply chain signals
   * @param batches - Production batches
   * @param launchDate - Planned launch date
   * @returns Array of identified risks
   */
  assessNewProductRisks(
    supplySignals: SupplySignals,
    batches: ProductionBatch[],
    launchDate: Date
  ): Risk[] {
    const risks: Risk[] = [];

    // Capacity constraint risk
    if (supplySignals.capacityFlag) {
      risks.push({
        type: 'capacity',
        severity: 'high',
        description: 'Supplier capacity constraints may delay production',
        mitigation: 'Secure backup supplier or adjust launch timeline',
      });
    }

    // Timeline risk - production start in past
    const now = new Date();
    if (batches.some((b) => new Date(b.productionStartDate) < now)) {
      risks.push({
        type: 'timeline',
        severity: 'high',
        description: 'Production start date is in the past',
        mitigation: 'Review and adjust launch timeline immediately',
      });
    }

    // Timeline risk - late delivery
    if (batches.length > 0) {
      const firstDelivery = new Date(batches[0].deliveryDate);
      if (firstDelivery > launchDate) {
        risks.push({
          type: 'timeline',
          severity: 'high',
          description: 'First batch delivery scheduled after launch date',
          mitigation: 'Expedite production or delay launch date',
        });
      }
    }

    // Capacity utilization risk
    if (
      supplySignals.maxCapacity &&
      supplySignals.currentUtilization &&
      supplySignals.currentUtilization > 0.85
    ) {
      risks.push({
        type: 'capacity',
        severity: 'medium',
        description: 'Supplier operating at high capacity utilization (>85%)',
        mitigation: 'Monitor supplier capacity closely or secure backup',
      });
    }

    // Multiple batch risk
    if (batches.length > 3) {
      risks.push({
        type: 'demand',
        severity: 'low',
        description: `Supply split across ${batches.length} batches increases complexity`,
        mitigation: 'Ensure proper inventory management and tracking',
      });
    }

    return risks;
  }

  /**
   * Assess risks for product replacement scenario
   *
   * @param supplySignals - Supply chain signals
   * @param availableInventory - Inventory from replaced product
   * @param totalDemand - Total forecasted demand
   * @param batches - Production batches
   * @param launchDate - Planned launch date
   * @returns Array of identified risks
   */
  assessReplacementRisks(
    supplySignals: SupplySignals,
    availableInventory: number,
    totalDemand: number,
    batches: ProductionBatch[],
    launchDate: Date
  ): Risk[] {
    const risks: Risk[] = [];

    // Overstock risk
    const inventoryDemandRatio = availableInventory / totalDemand;
    if (inventoryDemandRatio > RISK_THRESHOLDS.overstock.high) {
      risks.push({
        type: 'inventory',
        severity: 'high',
        description: `Existing inventory (${Math.round(inventoryDemandRatio * 100)}% of demand) creates significant overstock risk`,
        mitigation:
          'Extend phase-out period, implement promotional pricing, or consider alternative uses',
      });
    } else if (inventoryDemandRatio > RISK_THRESHOLDS.overstock.medium) {
      risks.push({
        type: 'inventory',
        severity: 'medium',
        description: `Existing inventory exceeds demand by ${Math.round((inventoryDemandRatio - 1) * 100)}%`,
        mitigation: 'Implement gradual phase-out strategy with demand monitoring',
      });
    }

    // Low inventory utilization (minimal benefit from replacement)
    if (
      availableInventory > 0 &&
      inventoryDemandRatio < RISK_THRESHOLDS.underutilization.low
    ) {
      risks.push({
        type: 'inventory',
        severity: 'low',
        description: 'Limited existing inventory provides minimal cost savings',
        mitigation: 'Consider standard new product launch instead of replacement',
      });
    }

    // Timeline risks (similar to new product)
    const now = new Date();
    if (batches.some((b) => new Date(b.productionStartDate) < now)) {
      risks.push({
        type: 'timeline',
        severity: 'high',
        description: 'Production start date is in the past',
        mitigation: 'Review and adjust transition timeline',
      });
    }

    // Capacity constraint risk
    if (supplySignals.capacityFlag) {
      risks.push({
        type: 'capacity',
        severity: 'medium',
        description: 'Supplier capacity constraints may affect transition',
        mitigation: 'Leverage existing inventory buffer while resolving constraints',
      });
    }

    // Demand fulfillment risk (insufficient inventory + production)
    const totalSupply = availableInventory + batches.reduce((sum, b) => sum + b.quantity, 0);
    const shortfall = totalDemand - totalSupply;
    if (shortfall > totalDemand * 0.1) {
      risks.push({
        type: 'demand',
        severity: 'high',
        description: `Supply plan falls short by ${Math.round((shortfall / totalDemand) * 100)}% of demand`,
        mitigation: 'Increase production quantities or adjust demand forecast',
      });
    }

    return risks;
  }

  /**
   * Calculate overall risk level from individual risks
   *
   * @param risks - Array of individual risks
   * @returns Overall risk severity
   */
  calculateOverallRisk(risks: Risk[]): RiskSeverity {
    if (risks.length === 0) return 'low';

    // If any risk is high, overall is high
    if (risks.some((r) => r.severity === 'high')) return 'high';

    // If 2+ medium risks or 1 medium + multiple low, overall is medium
    const mediumCount = risks.filter((r) => r.severity === 'medium').length;
    const lowCount = risks.filter((r) => r.severity === 'low').length;

    if (mediumCount >= 2 || (mediumCount >= 1 && lowCount >= 2)) return 'medium';
    if (mediumCount >= 1) return 'medium';

    return 'low';
  }

  /**
   * Assess overall risk for simple case (backward compatibility)
   *
   * @param supplySignals - Supply chain signals
   * @param availableInventory - Inventory available (0 for new product)
   * @param totalDemand - Total forecasted demand
   * @returns Overall risk severity
   */
  assessOverallRiskSimple(
    supplySignals: SupplySignals,
    availableInventory: number,
    totalDemand: number
  ): RiskSeverity {
    // Capacity flag = high risk
    if (supplySignals.capacityFlag) return 'high';

    // Severe overstock = high risk
    if (availableInventory > totalDemand * 2) return 'high';

    // Moderate overstock = medium risk
    if (availableInventory > totalDemand * 1.2) return 'medium';

    return 'low';
  }

  /**
   * Perform complete risk assessment
   *
   * @param params - Risk assessment parameters
   * @returns Complete risk assessment with overall risk and individual risks
   */
  performRiskAssessment(params: RiskAssessmentParams): RiskAssessment {
    const { supplySignals, batches, launchDate, availableInventory = 0, totalDemand } = params;

    let risks: Risk[];

    if (availableInventory > 0) {
      // Replacement scenario
      risks = this.assessReplacementRisks(
        supplySignals,
        availableInventory,
        totalDemand,
        batches,
        launchDate
      );
    } else {
      // New product scenario
      risks = this.assessNewProductRisks(supplySignals, batches, launchDate);
    }

    const overallRisk = this.calculateOverallRisk(risks);

    return {
      overallRisk,
      risks,
    };
  }

  /**
   * Get risk color for UI display
   *
   * @param severity - Risk severity level
   * @returns Tailwind color class
   */
  getRiskColor(severity: RiskSeverity): string {
    switch (severity) {
      case 'high':
        return 'text-red-500';
      case 'medium':
        return 'text-amber-500';
      case 'low':
        return 'text-green-500';
      default:
        return 'text-gray-500';
    }
  }

  /**
   * Get risk badge variant for UI display
   *
   * @param severity - Risk severity level
   * @returns Badge variant string
   */
  getRiskBadgeVariant(
    severity: RiskSeverity
  ): 'default' | 'secondary' | 'destructive' | 'outline' {
    switch (severity) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'secondary';
      case 'low':
        return 'default';
      default:
        return 'outline';
    }
  }
}

/**
 * Singleton instance for convenience
 */
export const riskAssessor = new RiskAssessor();

/**
 * Default export
 */
export default riskAssessor;
