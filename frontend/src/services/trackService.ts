import { apiClient } from './apiClient';
import { MOCK_TRACKS } from '../data/mockRailwayData';
import type { TrackSection } from '../types/railway';

export const trackService = {
  async listTracks(): Promise<TrackSection[]> {
    try {
      const { data } = await apiClient.get<TrackSection[]>('/api/v1/tracks');
      return data;
    } catch {
      return MOCK_TRACKS;
    }
  },

  async getTrack(trackId: string): Promise<TrackSection | undefined> {
    try {
      const { data } = await apiClient.get<TrackSection>(`/api/v1/tracks/${trackId}`);
      return data;
    } catch {
      return MOCK_TRACKS.find((t) => t.track_id === trackId);
    }
  },
};

