import { apiClient } from './apiClient';
import {
  MOCK_ANALYTICS_OVERVIEW,
  MOCK_DELAY_PREDICTIONS,
  MOCK_DURATION_PREDICTIONS,
  MOCK_FAILURE_RISKS,
  MOCK_MODEL_METRICS,
} from '../data/mockOperationsData';
import type {
  AnalyticsOverview,
  MaintenanceDurationPrediction,
  ModelPerformanceMetric,
  TrackFailureRisk,
  TrainDelayPrediction,
} from '../types/operations';

export interface PredictionsBundle {
  durationPredictions: MaintenanceDurationPrediction[];
  delayPredictions: TrainDelayPrediction[];
  failureRisks: TrackFailureRisk[];
  modelMetrics: ModelPerformanceMetric[];
}

export const analyticsService = {
  async getAnalyticsOverview(): Promise<AnalyticsOverview> {
    try {
      const { data } = await apiClient.get<AnalyticsOverview>('/api/v1/analytics/overview');
      return data;
    } catch {
      return MOCK_ANALYTICS_OVERVIEW;
    }
  },

  async getPredictions(): Promise<PredictionsBundle> {
    try {
      const { data } = await apiClient.get<PredictionsBundle>('/api/v1/analytics/predictions');
      return data;
    } catch {
      return {
        durationPredictions: MOCK_DURATION_PREDICTIONS,
        delayPredictions: MOCK_DELAY_PREDICTIONS,
        failureRisks: MOCK_FAILURE_RISKS,
        modelMetrics: MOCK_MODEL_METRICS,
      };
    }
  },
};

