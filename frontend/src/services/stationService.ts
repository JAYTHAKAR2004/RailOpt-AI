import { apiClient } from './apiClient';
import { MOCK_STATIONS } from '../data/mockRailwayData';
import type { Station } from '../types/railway';

export const stationService = {
  async listStations(): Promise<Station[]> {
    try {
      const { data } = await apiClient.get<Station[]>('/api/v1/stations');
      return data;
    } catch {
      return MOCK_STATIONS;
    }
  },

  async getStation(stationId: string): Promise<Station | undefined> {
    try {
      const { data } = await apiClient.get<Station>(`/api/v1/stations/${stationId}`);
      return data;
    } catch {
      return MOCK_STATIONS.find((s) => s.station_id === stationId);
    }
  },
};

