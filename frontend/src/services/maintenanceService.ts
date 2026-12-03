import { apiClient } from './apiClient';
import { MOCK_MAINTENANCE_REQUESTS } from '../data/mockOperationsData';
import { MOCK_MAINTENANCE_TEAMS, MOCK_TRACKS } from '../data/mockRailwayData';
import type {
  CreateMaintenanceRequestInput,
  MaintenanceRequest,
  MaintenanceRequestStatus,
} from '../types/operations';

let localRequestsStore: MaintenanceRequest[] = [...MOCK_MAINTENANCE_REQUESTS];

export const maintenanceService = {
  async listRequests(): Promise<MaintenanceRequest[]> {
    try {
      const { data } = await apiClient.get<MaintenanceRequest[]>('/api/v1/maintenance/requests');
      return data;
    } catch {
      return [...localRequestsStore];
    }
  },

  async createRequest(input: CreateMaintenanceRequestInput): Promise<MaintenanceRequest> {
    try {
      const { data } = await apiClient.post<MaintenanceRequest>(
        '/api/v1/maintenance/requests',
        input
      );
      return data;
    } catch {
      const track = MOCK_TRACKS.find((t) => t.track_id === input.track_id);
      const team = MOCK_MAINTENANCE_TEAMS.find(
        (t) => t.team_id === input.assigned_team_id
      );
      const created: MaintenanceRequest = {
        request_id: `MREQ-${Math.floor(210 + Math.random() * 780)}`,
        track_id: input.track_id,
        track_name: track?.name || input.track_id,
        maintenance_type: input.maintenance_type,
        priority: input.priority,
        estimated_duration_hours: input.estimated_duration_hours,
        assigned_team_id: input.assigned_team_id,
        assigned_team_name: team?.team_name || null,
        preferred_window_start: input.preferred_window_start,
        preferred_window_end: input.preferred_window_end,
        status: input.assigned_team_id ? 'scheduled' : 'pending',
        notes: input.notes,
        created_at: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };
      localRequestsStore = [created, ...localRequestsStore];
      return created;
    }
  },

  async updateRequestStatus(
    requestId: string,
    status: MaintenanceRequestStatus
  ): Promise<MaintenanceRequest | null> {
    try {
      const { data } = await apiClient.patch<MaintenanceRequest>(
        `/api/v1/maintenance/requests/${requestId}`,
        { status }
      );
      return data;
    } catch {
      localRequestsStore = localRequestsStore.map((req) =>
        req.request_id === requestId ? { ...req, status } : req
      );
      return localRequestsStore.find((r) => r.request_id === requestId) || null;
    }
  },
};

