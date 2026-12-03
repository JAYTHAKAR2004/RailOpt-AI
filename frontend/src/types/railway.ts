export type TrainType = 'express' | 'superfast' | 'passenger' | 'freight';

export type TrainOperationalStatus =
  | 'on_time'
  | 'delayed'
  | 'in_transit'
  | 'at_station'
  | 'held';

export type TrackAvailabilityStatus =
  | 'operational'
  | 'restricted'
  | 'maintenance_block'
  | 'conflict';

export type AlertSeverity = 'critical' | 'warning' | 'info';

export interface Station {
  station_id: string;
  name: string;
  city: string;
  code: string;
  latitude: number;
  longitude: number;
  platforms: number;
  status: 'operational' | 'congested' | 'maintenance';
  active_trains_count: number;
}

export interface TrackSection {
  track_id: string;
  name: string;
  source_station: string;
  destination_station: string;
  distance_km: number;
  capacity: number;
  current_reservations: number;
  occupancy_percent: number;
  availability: TrackAvailabilityStatus;
  maintenance_status: 'none' | 'scheduled' | 'active' | 'restriction';
  max_speed_kmh: number;
  electrified: boolean;
  restriction_note?: string;
  conflict_count: number;
}

export interface Train {
  train_id: string;
  train_name: string;
  train_type: TrainType;
  priority: number; // 1 (highest) to 5 (lowest)
  average_speed: number;
  current_station: string;
  next_station: string;
  estimated_arrival: string;
  delay_minutes: number;
  operational_status: TrainOperationalStatus;
  assigned_track: string;
}

export interface MaintenanceTeam {
  team_id: string;
  team_name: string;
  specialization: string;
  available: boolean;
  assigned_corridor: string;
  members_count: number;
}

export interface NetworkSummary {
  total_stations: number;
  total_tracks: number;
  active_trains: number;
  available_maintenance_teams: number;
  total_maintenance_teams: number;
  active_maintenance_blocks: number;
  pending_maintenance_requests: number;
  current_simulated_delay_avg_min: number;
  network_status: 'nominal' | 'degraded' | 'critical';
}

export interface OperationalEvent {
  id: string;
  timestamp: string;
  category: 'train' | 'track' | 'maintenance' | 'optimization' | 'system';
  title: string;
  description: string;
  severity: AlertSeverity;
}

export interface CriticalAlert {
  id: string;
  title: string;
  detail: string;
  track_id?: string;
  train_id?: string;
  severity: AlertSeverity;
  timestamp: string;
  acknowledged: boolean;
}

