import { apiClient } from './apiClient';
import { MOCK_OPTIMIZATION_RESULT } from '../data/mockOperationsData';
import type { OptimizationResult } from '../types/operations';

export const optimizationService = {
  async getLatestResult(): Promise<OptimizationResult> {
    try {
      const { data } = await apiClient.get<OptimizationResult>('/api/v1/optimization/latest');
      return { ...data, source: 'backend' };
    } catch {
      return MOCK_OPTIMIZATION_RESULT;
    }
  },

  async runOptimization(objective?: string): Promise<OptimizationResult> {
    try {
      const { data } = await apiClient.post<OptimizationResult>('/api/v1/optimization/run', {
        objective,
      });
      return { ...data, source: 'backend' };
    } catch {
      // Simulate brief solver latency before returning clearly labelled demonstration data
      await new Promise((resolve) => setTimeout(resolve, 650));
      return {
        ...MOCK_OPTIMIZATION_RESULT,
        run_id: `OPT-DEMO-${Date.now().toString().slice(-5)}`,
        source: 'demonstration',
        executed_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
        objective: objective || MOCK_OPTIMIZATION_RESULT.objective,
      };
    }
  },
};

