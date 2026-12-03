import { apiClient } from './apiClient';
import { MOCK_TRAINS } from '../data/mockRailwayData';
import type { Train } from '../types/railway';

export const trainService = {
  async listTrains(): Promise<Train[]> {
    try {
      const { data } = await apiClient.get<Train[]>('/api/v1/trains');
      return data;
    } catch {
      return MOCK_TRAINS;
    }
  },

  async getTrain(trainId: string): Promise<Train | undefined> {
    try {
      const { data } = await apiClient.get<Train>(`/api/v1/trains/${trainId}`);
      return data;
    } catch {
      return MOCK_TRAINS.find((t) => t.train_id === trainId);
    }
  },
};

