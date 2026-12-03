import { useCallback, useMemo, useState } from 'react';
import { AlertTriangle, Gauge, ShieldAlert } from 'lucide-react';
import { KpiCard } from '../components/common/KpiCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { ErrorBanner, LoadingState } from '../components/common/StateViews';
import { useAsyncData } from '../hooks/useAsyncData';
import { trackService } from '../services';
import type { TrackAvailabilityStatus } from '../types/railway';

export function TrackMonitoringPage() {
  const fetchTracks = useCallback(() => trackService.listTracks(), []);
  const { data: tracks, loading, error, reload } = useAsyncData(fetchTracks);
  const [filter, setFilter] = useState<TrackAvailabilityStatus | 'all'>('all');

  const filtered = useMemo(() => {
    if (!tracks) return [];
    return filter === 'all'
      ? tracks
      : tracks.filter((t) => t.availability === filter);
  }, [tracks, filter]);

  if (loading && !tracks) return <LoadingState />;
  if (error || !tracks) {
    return (
      <ErrorBanner
        message={error || 'Unable to load track monitoring metrics.'}
        onRetry={reload}
      />
    );
  }

  const avgOccupancy = Math.round(
    tracks.reduce((sum, t) => sum + t.occupancy_percent, 0) / tracks.length
  );
  const totalConflicts = tracks.reduce((sum, t) => sum + t.conflict_count, 0);
  const restrictedCount = tracks.filter(
    (t) => t.availability !== 'operational'
  ).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          label="Avg Corridor Occupancy"
          value={`${avgOccupancy}%`}
          sublabel="Across all monitored sections"
          icon={<Gauge className="h-4 w-4" />}
          accent="cyan"
        />
        <KpiCard
          label="Restricted / Blocked"
          value={restrictedCount}
          sublabel="Sections with speed caps or blocks"
          icon={<AlertTriangle className="h-4 w-4" />}
          accent="amber"
        />
        <KpiCard
          label="Scheduling Conflicts"
          value={totalConflicts}
          sublabel="Active train vs. block overlaps"
          icon={<ShieldAlert className="h-4 w-4" />}
          accent={totalConflicts > 0 ? 'red' : 'green'}
        />
      </div>

      {/* Availability Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          ['all', 'operational', 'restricted', 'maintenance_block', 'conflict'] as const
        ).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
              filter === status
                ? 'border-cyan-500/45 bg-cyan-500/15 text-cyan-300'
                : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            {status.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Track Section Utilization Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((track) => {
          const availableSlots = Math.max(
            0,
            track.capacity - track.current_reservations
          );
          const barColor =
            track.occupancy_percent >= 85
              ? 'bg-rose-500'
              : track.occupancy_percent >= 70
                ? 'bg-amber-500'
                : 'bg-emerald-500';

          return (
            <div key={track.track_id} className="panel rounded-xl p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-semibold text-cyan-300">
                    {track.track_id}
                  </span>
                  <h3 className="text-sm font-semibold text-slate-100">
                    {track.name}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {track.source_station.replace('STN-', '')} →{' '}
                    {track.destination_station.replace('STN-', '')} ·{' '}
                    {track.distance_km} km · Max {track.max_speed_kmh} km/h
                  </p>
                </div>
                <StatusBadge
                  label={track.availability.replace('_', ' ')}
                  tone={
                    track.availability === 'operational'
                      ? 'success'
                      : track.availability === 'restricted'
                        ? 'warning'
                        : track.availability === 'maintenance_block'
                          ? 'info'
                          : 'danger'
                  }
                />
              </div>

              {/* Occupancy Progress */}
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Track Occupancy</span>
                  <span className="font-mono font-semibold text-slate-100 tabular-nums">
                    {track.occupancy_percent}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all ${barColor}`}
                    style={{ width: `${track.occupancy_percent}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                <div className="panel-subtle rounded-lg p-2">
                  <span className="text-[11px] text-slate-400">Reserved</span>
                  <p className="font-mono font-semibold text-slate-100">
                    {track.current_reservations} slots
                  </p>
                </div>
                <div className="panel-subtle rounded-lg p-2">
                  <span className="text-[11px] text-slate-400">Available</span>
                  <p className="font-mono font-semibold text-emerald-300">
                    {availableSlots} slots
                  </p>
                </div>
                <div className="panel-subtle rounded-lg p-2">
                  <span className="text-[11px] text-slate-400">Conflicts</span>
                  <p
                    className={`font-mono font-semibold ${
                      track.conflict_count > 0
                        ? 'text-rose-400'
                        : 'text-slate-300'
                    }`}
                  >
                    {track.conflict_count}
                  </p>
                </div>
              </div>

              {track.restriction_note && (
                <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-950/20 px-3 py-2 text-[11px] text-amber-200">
                  Restriction: {track.restriction_note}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

