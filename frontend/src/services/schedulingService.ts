import { apiClient } from './apiClient';
import {
  MOCK_MAINTENANCE_BLOCKS,
  MOCK_TRAIN_MOVEMENT_SLOTS,
} from '../data/mockOperationsData';
import type { MaintenanceBlock, TrainMovementSlot } from '../types/operations';

export interface SchedulingData {
  blocks: MaintenanceBlock[];
  trainSlots: TrainMovementSlot[];
}

export const schedulingService = {
  async getSchedule(): Promise<SchedulingData> {
    try {
      const { data } = await apiClient.get<SchedulingData>('/api/v1/scheduling');
      return data;
    } catch {
      return {
        blocks: MOCK_MAINTENANCE_BLOCKS,
        trainSlots: MOCK_TRAIN_MOVEMENT_SLOTS,
      };
    }
  },
};

