import { apiClient } from './apiClient';
import {
  MOCK_CRITICAL_ALERTS,
  MOCK_MAINTENANCE_TEAMS,
  MOCK_NETWORK_SUMMARY,
  MOCK_OPERATIONAL_EVENTS,
  MOCK_TRAIN_ACTIVITY_SERIES,
} from '../data/mockRailwayData';
import type {
  CriticalAlert,
  MaintenanceTeam,
  NetworkSummary,
  OperationalEvent,
} from '../types/railway';

export interface OverviewPayload {
  summary: NetworkSummary;
  events: OperationalEvent[];
  alerts: CriticalAlert[];
  teams: MaintenanceTeam[];
  activitySeries: typeof MOCK_TRAIN_ACTIVITY_SERIES;
  dataSource: 'backend' | 'demonstration';
}

export const networkService = {
  async getNetworkSummary(): Promise<NetworkSummary> {
    try {
      const { data } = await apiClient.get<NetworkSummary>('/api/v1/network/summary');
      return data;
    } catch {
      return MOCK_NETWORK_SUMMARY;
    }
  },

  async getOverviewDashboard(): Promise<OverviewPayload> {
    try {
      const { data } = await apiClient.get<OverviewPayload>('/api/v1/network/overview');
      return { ...data, dataSource: 'backend' };
    } catch {
      return {
        summary: MOCK_NETWORK_SUMMARY,
        events: MOCK_OPERATIONAL_EVENTS,
        alerts: MOCK_CRITICAL_ALERTS,
        teams: MOCK_MAINTENANCE_TEAMS,
        activitySeries: MOCK_TRAIN_ACTIVITY_SERIES,
        dataSource: 'demonstration',
      };
    }
  },

  async getMaintenanceTeams(): Promise<MaintenanceTeam[]> {
    try {
      const { data } = await apiClient.get<MaintenanceTeam[]>('/api/v1/maintenance/teams');
      return data;
    } catch {
      return MOCK_MAINTENANCE_TEAMS;
    }
  },
};

