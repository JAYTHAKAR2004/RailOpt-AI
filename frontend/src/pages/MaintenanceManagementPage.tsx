import { useCallback, useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, Plus, Wrench } from 'lucide-react';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Modal } from '../components/common/Modal';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmptyState, ErrorBanner, LoadingState } from '../components/common/StateViews';
import { useAsyncData } from '../hooks/useAsyncData';
import { useNotifications } from '../hooks/NotificationContext';
import {
  maintenanceService,
  networkService,
  trackService,
} from '../services';
import type {
  MaintenancePriority,
  MaintenanceRequest,
  MaintenanceRequestStatus,
  MaintenanceType,
} from '../types/operations';

export function MaintenanceManagementPage() {
  const { notify } = useNotifications();

  const fetchAll = useCallback(async () => {
    const [requests, tracks, teams] = await Promise.all([
      maintenanceService.listRequests(),
      trackService.listTracks(),
      networkService.getMaintenanceTeams(),
    ]);
    return { requests, tracks, teams };
  }, []);

  const { data, loading, error, reload } = useAsyncData(fetchAll);
  const [statusTab, setStatusTab] = useState<'all' | 'pending' | 'scheduled' | 'completed'>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [confirmComplete, setConfirmComplete] =
    useState<MaintenanceRequest | null>(null);

  // Form state
  const [trackId, setTrackId] = useState('TRK-03');
  const [maintType, setMaintType] = useState<MaintenanceType>('rail_grinding');
  const [priority, setPriority] = useState<MaintenancePriority>('high');
  const [durationHrs, setDurationHrs] = useState(2.5);
  const [teamId, setTeamId] = useState<string>('');
  const [windowStart, setWindowStart] = useState('2026-12-04T01:00');
  const [windowEnd, setWindowEnd] = useState('2026-12-04T03:30');
  const [notes, setNotes] = useState('');

  const filteredRequests = useMemo(() => {
    if (!data) return [];
    if (statusTab === 'all') return data.requests;
    if (statusTab === 'scheduled') {
      return data.requests.filter(
        (r) => r.status === 'scheduled' || r.status === 'in_progress'
      );
    }
    return data.requests.filter((r) => r.status === statusTab);
  }, [data, statusTab]);

  if (loading && !data) return <LoadingState />;
  if (error || !data) {
    return (
      <ErrorBanner
        message={error || 'Unable to load maintenance requests.'}
        onRetry={reload}
      />
    );
  }

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const created = await maintenanceService.createRequest({
      track_id: trackId,
      maintenance_type: maintType,
      priority,
      estimated_duration_hours: durationHrs,
      assigned_team_id: teamId || null,
      preferred_window_start: windowStart,
      preferred_window_end: windowEnd,
      notes,
    });
    setCreateOpen(false);
    setNotes('');
    notify(
      'Maintenance request created',
      'success',
      `${created.request_id} queued for ${created.track_id}.`
    );
    reload();
  };

  const handleMarkComplete = async () => {
    if (!confirmComplete) return;
    await maintenanceService.updateRequestStatus(
      confirmComplete.request_id,
      'completed'
    );
    notify(
      'Maintenance completed',
      'success',
      `${confirmComplete.request_id} marked as completed.`
    );
    setConfirmComplete(null);
    reload();
  };

  const priorityTone = (p: MaintenancePriority) =>
    p === 'critical'
      ? 'danger'
      : p === 'high'
        ? 'warning'
        : p === 'medium'
          ? 'info'
          : 'neutral';

  const statusTone = (s: MaintenanceRequestStatus) =>
    s === 'completed'
      ? 'success'
      : s === 'in_progress'
        ? 'warning'
        : s === 'scheduled'
          ? 'info'
          : 'neutral';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'pending', 'scheduled', 'completed'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusTab(tab)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-medium capitalize transition-colors ${
                statusTab === tab
                  ? 'border-cyan-500/45 bg-cyan-500/15 text-cyan-300'
                  : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-cyan-500"
        >
          <Plus className="h-4 w-4" />
          New Maintenance Request
        </button>
      </div>

      {filteredRequests.length === 0 ? (
        <EmptyState
          title="No maintenance requests in this view"
          description="Create a new maintenance request or switch status tabs."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredRequests.map((req) => (
            <div key={req.request_id} className="panel rounded-xl p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-cyan-300">
                      {req.request_id}
                    </span>
                    <StatusBadge
                      label={req.priority}
                      tone={priorityTone(req.priority)}
                    />
                    <StatusBadge
                      label={req.status.replace('_', ' ')}
                      tone={statusTone(req.status)}
                    />
                  </div>
                  <h3 className="mt-1.5 text-sm font-semibold text-slate-100">
                    {req.track_id} · {req.track_name}
                  </h3>
                </div>

                {req.status !== 'completed' && (
                  <button
                    type="button"
                    onClick={() => setConfirmComplete(req)}
                    className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/20"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Complete
                  </button>
                )}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
                <div className="panel-subtle rounded-lg p-2">
                  <span className="text-[11px] text-slate-400">Type</span>
                  <p className="mt-0.5 capitalize text-slate-200">
                    {req.maintenance_type.replace('_', ' ')}
                  </p>
                </div>
                <div className="panel-subtle rounded-lg p-2">
                  <span className="text-[11px] text-slate-400">Duration</span>
                  <p className="mt-0.5 font-mono text-slate-200">
                    {req.estimated_duration_hours} hrs
                  </p>
                </div>
                <div className="panel-subtle col-span-2 rounded-lg p-2 sm:col-span-1">
                  <span className="text-[11px] text-slate-400">Team</span>
                  <p className="mt-0.5 truncate text-slate-200">
                    {req.assigned_team_name || 'Unassigned'}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <span className="font-mono">
                  Window: {req.preferred_window_start.replace('T', ' ')} →{' '}
                  {req.preferred_window_end.slice(11)}
                </span>
                <span>Created {req.created_at}</span>
              </div>
              {req.notes && (
                <p className="mt-2 border-t border-slate-800/80 pt-2 text-xs text-slate-400">
                  {req.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Maintenance Request Modal */}
      <Modal
        open={createOpen}
        title="Create Maintenance Request"
        subtitle="Submit a corridor possession request for scheduling & optimization"
        onClose={() => setCreateOpen(false)}
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="font-medium text-slate-300">Track Section</span>
              <select
                value={trackId}
                onChange={(e) => setTrackId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
              >
                {data.tracks.map((t) => (
                  <option key={t.track_id} value={t.track_id}>
                    {t.track_id} — {t.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-medium text-slate-300">
                Maintenance Type
              </span>
              <select
                value={maintType}
                onChange={(e) =>
                  setMaintType(e.target.value as MaintenanceType)
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
              >
                <option value="rail_grinding">Rail Grinding</option>
                <option value="ballast_tamping">Ballast Tamping</option>
                <option value="overhead_catenary">Overhead Catenary</option>
                <option value="signal_inspection">Signal Inspection</option>
                <option value="switch_replacement">Switch Replacement</option>
                <option value="bridge_structural">Bridge Structural</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-medium text-slate-300">Priority</span>
              <select
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as MaintenancePriority)
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-medium text-slate-300">
                Estimated Duration (hrs)
              </span>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="12"
                value={durationHrs}
                onChange={(e) => setDurationHrs(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
                required
              />
            </label>

            <label className="space-y-1 sm:col-span-2">
              <span className="font-medium text-slate-300">
                Assign Maintenance Team
              </span>
              <select
                value={teamId}
                onChange={(e) => setTeamId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
              >
                <option value="">Unassigned (Queue as Pending)</option>
                {data.teams.map((tm) => (
                  <option key={tm.team_id} value={tm.team_id}>
                    {tm.team_name} ({tm.available ? 'Available' : 'Busy'})
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-medium text-slate-300">
                Preferred Window Start
              </span>
              <input
                type="datetime-local"
                value={windowStart}
                onChange={(e) => setWindowStart(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
                required
              />
            </label>

            <label className="space-y-1">
              <span className="font-medium text-slate-300">
                Preferred Window End
              </span>
              <input
                type="datetime-local"
                value={windowEnd}
                onChange={(e) => setWindowEnd(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
                required
              />
            </label>

            <label className="space-y-1 sm:col-span-2">
              <span className="font-medium text-slate-300">
                Engineering Notes
              </span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Specify km chainage, speed restriction, or isolation requirements..."
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-800 pt-3">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 font-medium text-slate-200 hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-4 py-2 font-semibold text-white hover:bg-cyan-500"
            >
              <Wrench className="h-3.5 w-3.5" />
              Submit Request
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmComplete)}
        title="Confirm Maintenance Completion"
        message={
          confirmComplete
            ? `Mark ${confirmComplete.request_id} on ${confirmComplete.track_id} as completed and release track possession?`
            : ''
        }
        confirmLabel="Mark Completed"
        onConfirm={() => void handleMarkComplete()}
        onCancel={() => setConfirmComplete(null)}
      />
    </div>
  );
}

