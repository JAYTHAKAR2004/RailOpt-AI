export type MaintenanceType =
  | 'rail_grinding'
  | 'ballast_tamping'
  | 'overhead_catenary'
  | 'signal_inspection'
  | 'switch_replacement'
  | 'bridge_structural';

export type MaintenancePriority = 'critical' | 'high' | 'medium' | 'low';

export type MaintenanceRequestStatus =
  | 'pending'
  | 'scheduled'
  | 'in_progress'
  | 'completed';

export interface MaintenanceRequest {
  request_id: string;
  track_id: string;
  track_name: string;
  maintenance_type: MaintenanceType;
  priority: MaintenancePriority;
  estimated_duration_hours: number;
  assigned_team_id: string | null;
  assigned_team_name: string | null;
  preferred_window_start: string;
  preferred_window_end: string;
  status: MaintenanceRequestStatus;
  notes: string;
  created_at: string;
}

export interface CreateMaintenanceRequestInput {
  track_id: string;
  maintenance_type: MaintenanceType;
  priority: MaintenancePriority;
  estimated_duration_hours: number;
  assigned_team_id: string | null;
  preferred_window_start: string;
  preferred_window_end: string;
  notes: string;
}

export interface MaintenanceBlock {
  block_id: string;
  track_id: string;
  track_name: string;
  team_id: string;
  team_name: string;
  maintenance_type: MaintenanceType;
  start_time: string;
  end_time: string;
  status: 'scheduled' | 'active' | 'conflict' | 'completed';
  conflict_with_trains: string[];
  is_optimized_proposal?: boolean;
}

export interface TrainMovementSlot {
  slot_id: string;
  train_id: string;
  train_name: string;
  track_id: string;
  departure_time: string;
  arrival_time: string;
  priority: number;
  has_conflict: boolean;
}

export interface OptimizationConstraint {
  id: string;
  label: string;
  value: string;
  enforced: boolean;
}

export interface OptimizationScheduleItem {
  block_id: string;
  track_id: string;
  track_name: string;
  team_name: string;
  current_window: string;
  proposed_window: string;
  delay_impact_before_min: number;
  delay_impact_after_min: number;
  conflicts_before: number;
  conflicts_after: number;
}

export interface OptimizationResult {
  run_id: string;
  source: 'backend' | 'demonstration';
  executed_at: string;
  objective: string;
  solver_status: 'optimal' | 'feasible' | 'in_progress';
  solve_time_ms: number;
  constraints: OptimizationConstraint[];
  metrics: {
    estimated_train_delay_before_min: number;
    estimated_train_delay_after_min: number;
    maintenance_completion_before_hrs: number;
    maintenance_completion_after_hrs: number;
    total_conflicts_before: number;
    total_conflicts_after: number;
  };
  schedule_comparison: OptimizationScheduleItem[];
}

export type PredictionSource = 'simulated' | 'trained_model';

export interface MaintenanceDurationPrediction {
  id: string;
  track_id: string;
  maintenance_type: string;
  baseline_hours: number;
  predicted_hours: number;
  confidence_pct: number;
  source: PredictionSource;
}

export interface TrainDelayPrediction {
  train_id: string;
  train_name: string;
  corridor: string;
  predicted_delay_min: number;
  risk_level: 'low' | 'medium' | 'high';
  confidence_pct: number;
  contributing_factor: string;
  source: PredictionSource;
}

export interface TrackFailureRisk {
  track_id: string;
  track_name: string;
  risk_score: number; // 0-100
  risk_tier: 'low' | 'elevated' | 'critical';
  primary_indicator: string;
  confidence_pct: number;
  recommended_action: string;
  source: PredictionSource;
}

export interface ModelPerformanceMetric {
  model_name: string;
  target: string;
  mae: string;
  rmse: string;
  r2_or_auc: string;
  training_samples: number;
  source: PredictionSource;
  last_evaluated: string;
}

export interface AnalyticsOverview {
  delay_by_hour: { hour: string; baseline_min: number; optimized_min: number }[];
  track_utilization: { track_id: string; utilization_pct: number; capacity_trains: number }[];
  maintenance_performance: { month: string; completed: number; on_time_pct: number }[];
  efficiency_comparison: {
    metric: string;
    before: number;
    after: number;
    unit: string;
  }[];
}

export interface SystemSettings {
  operator_name: string;
  operator_role: string;
  operator_email: string;
  control_center: string;
  compact_tables: boolean;
  auto_refresh_seconds: number;
  theme_contrast: 'standard' | 'high';
  notify_critical_conflicts: boolean;
  notify_delay_threshold_min: number;
  notify_maintenance_updates: boolean;
  api_base_url: string;
  demo_mode_fallback: boolean;
}

