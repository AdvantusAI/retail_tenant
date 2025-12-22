/**
 * Supply Planning Calculator Service
 *
 * Pure business logic for calculating production batches, supply plans,
 * and inventory optimization. All functions are pure (no side effects)
 * for easy testing.
 */

import { ProductionBatch } from '../../types';
import { SUPPLY_CONFIG } from '../config/static-data';
import {
  BatchCalculationParams,
  ForecastPoint,
  PhaseOutPoint,
  TransitionPlan,
  InventoryUtilization,
  NewProductPlanParams,
  ReplacementPlanParams,
  SupplyRecommendation,
  ReplacedProductDetails,
} from './types';

/**
 * Supply Plan Calculator - Pure business logic for supply planning
 */
export class SupplyPlanCalculator {
  /**
   * Calculate production batches based on demand and MOQ constraints
   *
   * @param params - Batch calculation parameters
   * @returns Array of production batches with dates and costs
   *
   * @example
   * const batches = calculator.calculateProductionBatches({
   *   totalNeeded: 10000,
   *   moq: 5000,
   *   launchDate: new Date('2025-03-01'),
   *   leadTimeDays: 60
   * });
   */
  calculateProductionBatches(params: BatchCalculationParams): ProductionBatch[] {
    const { totalNeeded, moq, launchDate, leadTimeDays } = params;
    const batches: ProductionBatch[] = [];
    let remaining = totalNeeded;
    let batchNumber = 1;

    while (remaining > 0) {
      // Calculate batch size (respect MOQ but don't produce more than needed)
      const batchSize = Math.min(remaining, Math.max(moq, remaining));

      // Calculate production start date (work backwards from launch date)
      const productionStart = new Date(
        launchDate.getTime() - leadTimeDays * 24 * 60 * 60 * 1000
      );

      // Stagger batches to spread risk and optimize cash flow
      productionStart.setDate(
        productionStart.getDate() - (batchNumber - 1) * SUPPLY_CONFIG.batchStaggerDays
      );

      // Calculate delivery date
      const deliveryDate = new Date(
        productionStart.getTime() + leadTimeDays * 24 * 60 * 60 * 1000
      );

      batches.push({
        batchNumber,
        quantity: batchSize,
        productionStartDate: productionStart.toISOString().split('T')[0],
        deliveryDate: deliveryDate.toISOString().split('T')[0],
        cost: batchSize * SUPPLY_CONFIG.productionCostPerUnit,
      });

      remaining -= batchSize;
      batchNumber++;
    }

    return batches;
  }

  /**
   * Generate phase-out plan for replaced product
   *
   * Creates a weekly reduction schedule to deplete existing inventory
   * over the transition period.
   *
   * @param inventory - Current inventory units
   * @param weeks - Transition period in weeks
   * @returns Weekly inventory reduction schedule
   */
  generatePhaseOutPlan(inventory: number, weeks: number): PhaseOutPoint[] {
    const plan: PhaseOutPoint[] = [];
    const weeklyReduction = inventory / weeks;
    const now = Date.now();

    for (let i = 0; i < weeks; i++) {
      const date = new Date(now + i * 7 * 24 * 60 * 60 * 1000);
      const remainingInventory = Math.max(0, inventory - (i + 1) * weeklyReduction);

      plan.push({
        date: date.toISOString().split('T')[0],
        value: remainingInventory,
      });
    }

    return plan;
  }

  /**
   * Calculate total demand from forecast
   *
   * @param forecast - Array of forecast data points
   * @returns Total demand (sum of all forecast values)
   */
  calculateTotalDemand(forecast: ForecastPoint[]): number {
    return forecast.reduce((sum, point) => sum + point.value, 0);
  }

  /**
   * Calculate inventory utilization metrics for replacement scenario
   *
   * @param availableInventory - Units available from replaced product
   * @param totalDemand - Total forecasted demand
   * @returns Inventory utilization metrics
   */
  calculateInventoryUtilization(
    availableInventory: number,
    totalDemand: number
  ): InventoryUtilization {
    return {
      availableFromReplaced: availableInventory,
      utilizationPct: Math.min(100, (availableInventory / totalDemand) * 100),
      avoidedOverstock: Math.min(availableInventory, totalDemand),
      transferCost: availableInventory * SUPPLY_CONFIG.inventoryTransferCostMultiplier,
    };
  }

  /**
   * Calculate net production needed after accounting for existing inventory
   *
   * @param totalDemand - Total forecasted demand
   * @param availableInventory - Inventory available from replaced product
   * @param moq - Minimum order quantity
   * @returns Net quantity needed to produce
   */
  calculateNetProductionNeeded(
    totalDemand: number,
    availableInventory: number,
    moq: number
  ): number {
    const netDemand = Math.max(0, totalDemand - availableInventory);
    // Only apply MOQ if we actually need to produce
    return netDemand > 0 ? Math.max(netDemand, moq) : 0;
  }

  /**
   * Generate warnings for production schedule
   *
   * @param batches - Production batches
   * @param launchDate - Planned launch date
   * @param capacityFlag - Supplier capacity constraint indicator
   * @returns Array of warning messages
   */
  generateWarnings(
    batches: ProductionBatch[],
    launchDate: Date,
    capacityFlag: boolean
  ): string[] {
    const warnings: string[] = [];

    if (capacityFlag) {
      warnings.push(
        'Supplier capacity constraints detected. Consider alternative suppliers or adjusted timeline.'
      );
    }

    // Check if any batch production starts in the past
    const now = new Date();
    if (batches.some((b) => new Date(b.productionStartDate) < now)) {
      warnings.push(
        'Production start date is in the past. Review launch timeline immediately.'
      );
    }

    // Check if first batch delivery is after launch date
    if (batches.length > 0) {
      const firstDelivery = new Date(batches[0].deliveryDate);
      if (firstDelivery > launchDate) {
        warnings.push(
          'First batch delivery is after launch date. Adjust production schedule or launch date.'
        );
      }
    }

    return warnings;
  }

  /**
   * Generate warnings specific to replacement scenario
   *
   * @param availableInventory - Inventory from replaced product
   * @param totalDemand - Total forecasted demand
   * @param batches - Production batches
   * @param launchDate - Planned launch date
   * @returns Array of warning messages
   */
  generateReplacementWarnings(
    availableInventory: number,
    totalDemand: number,
    batches: ProductionBatch[],
    launchDate: Date
  ): string[] {
    const warnings: string[] = [];

    // Excess inventory warning
    if (availableInventory > totalDemand * 1.5) {
      warnings.push(
        'Existing inventory significantly exceeds demand. Consider extended phase-out period or promotional activities.'
      );
    }

    // Low inventory utilization warning
    if (availableInventory < totalDemand * 0.1) {
      warnings.push(
        'Limited existing inventory available. Minimal cost savings from replacement scenario.'
      );
    }

    // Check for timeline issues
    const now = new Date();
    if (batches.some((b) => new Date(b.productionStartDate) < now)) {
      warnings.push(
        'Production start date is in the past. Review transition timeline.'
      );
    }

    return warnings;
  }

  /**
   * Calculate complete supply plan for new product launch
   *
   * @param params - New product plan parameters
   * @returns Supply recommendation with batches and warnings
   */
  calculateNewProductPlan(params: NewProductPlanParams): SupplyRecommendation {
    const { demandForecast, supplySignals, launchDate } = params;
    const totalDemand = this.calculateTotalDemand(demandForecast);

    // Ensure we produce at least the MOQ
    const totalNeeded = Math.max(totalDemand, supplySignals.moq);

    // Calculate production batches
    const batches = this.calculateProductionBatches({
      totalNeeded,
      moq: supplySignals.moq,
      launchDate,
      leadTimeDays: supplySignals.leadTimeDays,
    });

    // Generate warnings
    const warnings = this.generateWarnings(
      batches,
      launchDate,
      supplySignals.capacityFlag
    );

    return {
      totalQuantityNeeded: totalNeeded,
      productionSchedule: batches,
      warnings,
    };
  }

  /**
   * Calculate complete supply plan for product replacement
   *
   * @param params - Replacement plan parameters
   * @returns Supply recommendation with inventory utilization and batches
   */
  calculateReplacementPlan(
    params: ReplacementPlanParams
  ): {
    supplyRecommendation: SupplyRecommendation;
    replacedProduct: ReplacedProductDetails;
  } {
    const {
      demandForecast,
      supplySignals,
      availableInventory,
      launchDate,
      overlapWeeks,
      replacedProductId,
      replacedProductName,
    } = params;

    const totalDemand = this.calculateTotalDemand(demandForecast);

    // Calculate net production needed
    const totalNeeded = this.calculateNetProductionNeeded(
      totalDemand,
      availableInventory,
      supplySignals.moq
    );

    // Calculate production batches (if needed)
    const batches =
      totalNeeded > 0
        ? this.calculateProductionBatches({
            totalNeeded,
            moq: supplySignals.moq,
            launchDate,
            leadTimeDays: supplySignals.leadTimeDays,
          })
        : [];

    // Calculate inventory utilization
    const inventoryUtilization = this.calculateInventoryUtilization(
      availableInventory,
      totalDemand
    );

    // Generate phase-out plan
    const phaseOutPlan = this.generatePhaseOutPlan(availableInventory, overlapWeeks);

    // Calculate phase-out date
    const phaseOutDate = new Date(
      launchDate.getTime() + overlapWeeks * 7 * 24 * 60 * 60 * 1000
    );

    // Generate warnings
    const warnings = this.generateReplacementWarnings(
      availableInventory,
      totalDemand,
      batches,
      launchDate
    );

    const replacedProduct: ReplacedProductDetails = {
      productId: replacedProductId,
      name: replacedProductName,
      currentInventory: availableInventory,
      plannedPhaseOutDate: phaseOutDate.toISOString().split('T')[0],
      transitionPlan: {
        overlapWeeks,
        inventoryTransfer: availableInventory > 0,
        salesDown: phaseOutPlan,
      },
    };

    return {
      supplyRecommendation: {
        totalQuantityNeeded: totalNeeded,
        productionSchedule: batches,
        inventoryUtilization,
        warnings,
      },
      replacedProduct,
    };
  }
}

/**
 * Singleton instance for convenience
 */
export const supplyCalculator = new SupplyPlanCalculator();

/**
 * Default export
 */
export default supplyCalculator;
