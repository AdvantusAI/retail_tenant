/**
 * Custom hook for supply planning calculations
 *
 * Encapsulates the business logic for calculating supply plans,
 * integrating with React Query for data fetching and state management.
 */

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supplyCalculator } from '../services/supply-planning/calculator';
import { riskAssessor } from '../services/supply-planning/risk-assessment';
import { launchService } from '../services/launches';
import {
  SupplyPlanResult,
  ForecastPoint,
  SupplySignals,
} from '../services/supply-planning/types';

/**
 * Parameters for supply plan calculation
 */
export interface CalculateSupplyPlanParams {
  scenario: 'new_product' | 'product_replacement';
  demandForecast: ForecastPoint[];
  launchDate: Date;
  productId?: string;

  // Replacement scenario specific
  replacedProductId?: string;
  replacedProductName?: string;
  availableInventory?: number;
  overlapWeeks?: number;
}

/**
 * Hook return type
 */
export interface UseSupplyCalculatorReturn {
  /**
   * Calculate supply plan with the given parameters
   */
  calculate: (params: CalculateSupplyPlanParams) => Promise<SupplyPlanResult>;

  /**
   * Whether a calculation is in progress
   */
  isCalculating: boolean;

  /**
   * Error from last calculation (if any)
   */
  error: Error | null;

  /**
   * Supply signals data (cached via React Query)
   */
  supplySignals: SupplySignals | undefined;

  /**
   * Whether supply signals are loading
   */
  isLoadingSignals: boolean;
}

/**
 * Custom hook for supply planning calculations
 *
 * @param productId - Product ID for fetching supply signals
 * @returns Calculation functions and state
 *
 * @example
 * const { calculate, isCalculating } = useSupplyCalculator('product-123');
 *
 * const handleCalculate = async () => {
 *   const result = await calculate({
 *     scenario: 'new_product',
 *     demandForecast: [...],
 *     launchDate: new Date('2025-03-01'),
 *   });
 *   // Use result...
 * };
 */
export function useSupplyCalculator(productId?: string): UseSupplyCalculatorReturn {
  const [isCalculating, setIsCalculating] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Fetch supply signals with React Query (cached)
  const {
    data: supplySignals,
    isLoading: isLoadingSignals,
  } = useQuery({
    queryKey: ['supply-signals', productId],
    queryFn: () => launchService.getSupplySignals(productId!),
    enabled: !!productId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  /**
   * Calculate supply plan
   */
  const calculate = async (
    params: CalculateSupplyPlanParams
  ): Promise<SupplyPlanResult> => {
    setIsCalculating(true);
    setError(null);

    try {
      const {
        scenario,
        demandForecast,
        launchDate,
        replacedProductId,
        replacedProductName,
        availableInventory = 0,
        overlapWeeks = 4,
      } = params;

      // Ensure we have supply signals
      if (!supplySignals) {
        throw new Error('Supply signals not available. Please provide a product ID.');
      }

      let result: SupplyPlanResult;

      if (scenario === 'new_product') {
        // Calculate new product plan
        const supplyRecommendation = supplyCalculator.calculateNewProductPlan({
          demandForecast,
          supplySignals,
          launchDate,
        });

        // Assess risks
        const totalDemand = supplyCalculator.calculateTotalDemand(demandForecast);
        const riskAssessment = riskAssessor.performRiskAssessment({
          supplySignals,
          batches: supplyRecommendation.productionSchedule,
          launchDate,
          totalDemand,
        });

        result = {
          scenario: 'new_product',
          demandForecast,
          supplyRecommendation,
          riskAssessment,
        };
      } else {
        // Calculate replacement plan
        if (!replacedProductId || !replacedProductName) {
          throw new Error('Replaced product ID and name are required for replacement scenario');
        }

        const { supplyRecommendation, replacedProduct } =
          supplyCalculator.calculateReplacementPlan({
            demandForecast,
            supplySignals,
            availableInventory,
            launchDate,
            overlapWeeks,
            replacedProductId,
            replacedProductName,
          });

        // Assess risks
        const totalDemand = supplyCalculator.calculateTotalDemand(demandForecast);
        const riskAssessment = riskAssessor.performRiskAssessment({
          supplySignals,
          batches: supplyRecommendation.productionSchedule,
          launchDate,
          availableInventory,
          totalDemand,
        });

        result = {
          scenario: 'product_replacement',
          replacedProduct,
          demandForecast,
          supplyRecommendation,
          riskAssessment,
        };
      }

      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error during calculation');
      setError(error);
      throw error;
    } finally {
      setIsCalculating(false);
    }
  };

  return {
    calculate,
    isCalculating,
    error,
    supplySignals,
    isLoadingSignals,
  };
}

/**
 * Default export
 */
export default useSupplyCalculator;
