import { useCallback, useMemo, useState } from 'react';
import { AlertTriangle, Calendar, GitCompare, Users } from 'lucide-react';
import { Modal } from '../components/common/Modal';
import { StatusBadge } from '../components/common/StatusBadge';
import { ErrorBanner, LoadingState } from '../components/common/StateViews';
import { useAsyncData } from '../hooks/useAsyncData';
import {
  networkService,
  optimizationService,
  schedulingService,
  trackService,
} from '../services';
import type { MaintenanceBlock } from '../types/operations';

export function BlockSchedulingPage() {
  const fetchSchedule = useCallback(async () => {
    const [schedule, tracks, teams, optimization] = await Promise.all([
      schedulingService.getSchedule(),
      trackService.listTracks(),
      networkService.getMaintenanceTeams(),
      optimizationService.getLatestResult(),
    ]);
    return { schedule, tracks, teams, optimization };
  }, []);

  const { data, loading, error, reload } = useAsyncData(fetchSchedule);
  const [selectedDate, setSelectedDate] = useState('2026-12-03');
  const [compareProposed, setCompareProposed] = useState(false);
  const [inspectedBlock, setInspectedBlock] = useState<MaintenanceBlock | null>(
    null
  );

  const conflictCount = useMemo(
    () =>
      data?.schedule.blocks.filter((b) => b.conflict_with_trains.length > 0)
        .length || 0,
    [data]
  );

  if (loading && !data) return <LoadingState />;
  if (error || !data) {
    return (
      <ErrorBanner
        message={error || 'Unable to load block scheduling timeline.'}
        onRetry={reload}
      />
    );
  }

  const { schedule, tracks, teams, optimization } = data;

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="panel flex flex-wrap items-center justify-between gap-3 rounded-xl p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <Calendar className="h-4 w-4 text-cyan-400" />
            <span>Schedule Date:</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-slate-100"
            />
          </label>

          <StatusBadge
            label={`${conflictCount} Blocks with Train Conflicts`}
            tone={conflictCount > 0 ? 'danger' : 'success'}
          />
        </div>

        <button
          type="button"
          onClick={() => setCompareProposed((v) => !v)}
          className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
            compareProposed
              ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
              : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-slate-600'
          }`}
        >
          <GitCompare className="h-4 w-4" />
          {compareProposed
            ? 'Hide Proposed Schedule Comparison'
            : 'Compare Proposed Schedule'}
        </button>
      </div>

      {/* Track Timeline & Train Movements */}
      <div className="panel rounded-xl p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Corridor Block &amp; Train Movement Timeline ({selectedDate})
            </h2>
            <p className="text-xs text-slate-400">
              Click any maintenance block to inspect conflicts, team allocation,
              and track availability.
            </p>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            {schedule.blocks.length} blocks · {schedule.trainSlots.length} train
            slots
          </span>
        </div>

        <div className="space-y-3">
          {tracks.slice(0, 7).map((track) => {
            const trackBlocks = schedule.blocks.filter(
              (b) => b.track_id === track.track_id
            );
            const trackTrains = schedule.trainSlots.filter(
              (s) => s.track_id === track.track_id
            );

            return (
              <div
                key={track.track_id}
                className="rounded-lg border border-slate-800 bg-slate-900/55 p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-cyan-300">
                      {track.track_id}
                    </span>
                    <span className="text-xs font-medium text-slate-200">
                      {track.name}
                    </span>
                  </div>
                  <StatusBadge
                    label={`${track.capacity - track.current_reservations} slots free`}
                    tone={
                      track.availability === 'operational'
                        ? 'success'
                        : track.availability === 'conflict'
                          ? 'danger'
                          : 'warning'
                    }
                  />
                </div>

                <div className="mt-2.5 flex flex-wrap gap-2">
                  {trackBlocks.map((blk) => (
                    <button
                      key={blk.block_id}
                      type="button"
                      onClick={() => setInspectedBlock(blk)}
                      className={`flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-left text-[11px] transition-colors ${
                        blk.status === 'conflict'
                          ? 'border-rose-500/45 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                          : blk.status === 'active'
                            ? 'border-amber-500/45 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                            : 'border-cyan-500/35 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20'
                      }`}
                    >
                      <span className="font-mono font-semibold">
                        {blk.block_id}
                      </span>
                      <span className="font-mono">
                        {blk.start_time}–{blk.end_time}
                      </span>
                      {blk.conflict_with_trains.length > 0 && (
                        <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                      )}
                    </button>
                  ))}

                  {trackTrains.map((slot) => (
                    <div
                      key={slot.slot_id}
                      className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] ${
                        slot.has_conflict
                          ? 'border-rose-500/35 bg-slate-900 text-rose-300'
                          : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                      }`}
                    >
                      <span className="font-mono font-semibold">
                        T{slot.train_id}
                      </span>
                      <span className="font-mono text-[10px] opacity-85">
                        {slot.departure_time}–{slot.arrival_time}
                      </span>
                    </div>
                  ))}

                  {trackBlocks.length === 0 && trackTrains.length === 0 && (
                    <span className="text-[11px] text-slate-500">
                      No blocks or priority movements scheduled in this window.
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Proposed Schedule Comparison Drawer */}
      {compareProposed && (
        <div className="panel rounded-xl border-cyan-500/35 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">
                Proposed Schedule Comparison ({optimization.source === 'backend' ? 'Backend' : 'Demonstration'})
              </h3>
              <p className="text-xs text-slate-400">
                Side-by-side comparison of shifted maintenance windows to
                eliminate train conflicts.
              </p>
            </div>
            <StatusBadge
              label={`Conflicts: ${optimization.metrics.total_conflicts_before} → ${optimization.metrics.total_conflicts_after}`}
              tone="success"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {optimization.schedule_comparison.map((item) => (
              <div key={item.block_id} className="panel-subtle rounded-lg p-3 text-xs">
                <div className="font-mono font-semibold text-cyan-300">
                  {item.block_id} · {item.track_id}
                </div>
                <p className="mt-0.5 text-slate-200">{item.track_name}</p>
                <div className="mt-2 space-y-1 font-mono text-[11px]">
                  <div className="text-rose-300">
                    Current: {item.current_window} ({item.conflicts_before} conflicts)
                  </div>
                  <div className="text-emerald-300">
                    Proposed: {item.proposed_window} ({item.conflicts_after} conflicts)
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Team Allocation */}
      <div className="panel rounded-xl p-4">
        <div className="mb-3 flex items-center gap-2">
          <Users className="h-4 w-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-slate-100">
            Maintenance Team Allocation
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {teams.map((tm) => (
            <div key={tm.team_id} className="panel-subtle rounded-lg p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-cyan-300">
                  {tm.team_id}
                </span>
                <StatusBadge
                  label={tm.available ? 'Available' : 'Deployed'}
                  tone={tm.available ? 'success' : 'warning'}
                />
              </div>
              <p className="mt-1.5 font-semibold text-slate-100">
                {tm.team_name}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {tm.assigned_corridor}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Block Inspection Modal */}
      <Modal
        open={Boolean(inspectedBlock)}
        title={
          inspectedBlock
            ? `${inspectedBlock.block_id} — ${inspectedBlock.track_name}`
            : ''
        }
        subtitle="Maintenance Block Inspection"
        onClose={() => setInspectedBlock(null)}
      >
        {inspectedBlock && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono text-cyan-300">
                {inspectedBlock.track_id}
              </span>
              <StatusBadge
                label={inspectedBlock.status}
                tone={
                  inspectedBlock.status === 'conflict'
                    ? 'danger'
                    : inspectedBlock.status === 'active'
                      ? 'warning'
                      : 'info'
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="panel-subtle rounded-lg p-2.5">
                <span className="text-slate-400">Window</span>
                <p className="mt-0.5 font-mono text-slate-100">
                  {inspectedBlock.start_time} – {inspectedBlock.end_time}
                </p>
              </div>
              <div className="panel-subtle rounded-lg p-2.5">
                <span className="text-slate-400">Assigned Team</span>
                <p className="mt-0.5 text-slate-100">
                  {inspectedBlock.team_name}
                </p>
              </div>
            </div>
            {inspectedBlock.conflict_with_trains.length > 0 && (
              <div className="rounded-lg border border-rose-500/35 bg-rose-950/20 p-3 text-rose-200">
                Conflicting Train IDs:{' '}
                <span className="font-mono font-semibold">
                  {inspectedBlock.conflict_with_trains.join(', ')}
                </span>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

