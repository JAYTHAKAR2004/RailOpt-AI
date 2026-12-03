import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Construction,
  GitBranch,
  ShieldAlert,
  TrainFront,
  Users,
  Wrench,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiCard } from '../components/common/KpiCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { ErrorBanner, LoadingState } from '../components/common/StateViews';
import { RailwayNetworkMap } from '../components/maps/RailwayNetworkMap';
import { useAsyncData } from '../hooks/useAsyncData';
import { useNotifications } from '../hooks/NotificationContext';
import {
  networkService,
  schedulingService,
  stationService,
  trackService,
} from '../services';
import type { CriticalAlert } from '../types/railway';

export function OverviewDashboard() {
  const { notify } = useNotifications();

  const fetchAll = useCallback(async () => {
    const [overview, stations, tracks, schedule] = await Promise.all([
      networkService.getOverviewDashboard(),
      stationService.listStations(),
      trackService.listTracks(),
      schedulingService.getSchedule(),
    ]);
    return { overview, stations, tracks, blocks: schedule.blocks };
  }, []);

  const { data, loading, error, reload } = useAsyncData(fetchAll);
  const [alerts, setAlerts] = useState<CriticalAlert[]>([]);

  useEffect(() => {
    if (data?.overview.alerts) {
      setAlerts(data.overview.alerts);
    }
  }, [data]);

  if (loading && !data) return <LoadingState />;
  if (error || !data) {
    return (
      <ErrorBanner
        message={error || 'Unable to load dashboard telemetry.'}
        onRetry={reload}
      />
    );
  }

  const { overview, stations, tracks, blocks } = data;
  const { summary, events, activitySeries } = overview;

  const handleAcknowledge = (alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a))
    );
    notify('Alert acknowledged', 'success', `Operational alert ${alertId} marked as acknowledged.`);
  };

  const networkTone =
    summary.network_status === 'nominal'
      ? 'success'
      : summary.network_status === 'degraded'
        ? 'warning'
        : 'danger';

  return (
    <div className="space-y-6">
      {/* Status strip */}
      <div className="panel flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3">
        <div className="flex items-center gap-3">
          <StatusBadge
            label={`Network Status: ${summary.network_status.toUpperCase()}`}
            tone={networkTone}
          />
          <span className="text-xs text-slate-400">
            Data source:{' '}
            <span className="font-mono text-slate-200">
              {overview.dataSource === 'backend'
                ? 'FastAPI Live'
                : 'Synthetic Demonstration'}
            </span>
          </span>
        </div>
        <span className="font-mono text-xs text-slate-400">
          2 critical block conflicts require dispatch review
        </span>
      </div>

      {/* 8 Operational KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Stations"
          value={summary.total_stations}
          sublabel="Corridor junctions & terminals"
          icon={<Building2 className="h-4 w-4" />}
          accent="cyan"
        />
        <KpiCard
          label="Track Sections"
          value={summary.total_tracks}
          sublabel="Monitored mainline & spurs"
          icon={<GitBranch className="h-4 w-4" />}
          accent="blue"
        />
        <KpiCard
          label="Active Trains"
          value={summary.active_trains}
          sublabel="In transit & scheduled slots"
          icon={<TrainFront className="h-4 w-4" />}
          accent="green"
        />
        <KpiCard
          label="Maint. Teams Available"
          value={`${summary.available_maintenance_teams} / ${summary.total_maintenance_teams}`}
          sublabel="Standby engineering units"
          icon={<Users className="h-4 w-4" />}
          accent="cyan"
        />
        <KpiCard
          label="Active Maint. Blocks"
          value={summary.active_maintenance_blocks}
          sublabel="Current corridor possessions"
          icon={<Construction className="h-4 w-4" />}
          accent="amber"
        />
        <KpiCard
          label="Pending Requests"
          value={summary.pending_maintenance_requests}
          sublabel="Awaiting window allocation"
          icon={<Wrench className="h-4 w-4" />}
          accent="blue"
        />
        <KpiCard
          label="Avg Simulated Delay"
          value={`${summary.current_simulated_delay_avg_min.toFixed(1)} min`}
          sublabel="Across active corridor trains"
          icon={<Clock className="h-4 w-4" />}
          accent="red"
        />
        <KpiCard
          label="Network Status"
          value={summary.network_status.toUpperCase()}
          sublabel="2 sections under restriction"
          icon={<Activity className="h-4 w-4" />}
          accent={summary.network_status === 'nominal' ? 'green' : 'amber'}
        />
      </div>

      {/* Map + Train Activity Chart */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="panel rounded-xl p-4 xl:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Railway Network Overview
              </h2>
              <p className="text-xs text-slate-400">
                Live corridor topology, active blocks, and track status
              </p>
            </div>
            <span className="font-mono text-[11px] text-cyan-400">
              {stations.length} stations · {tracks.length} tracks
            </span>
          </div>
          <RailwayNetworkMap
            stations={stations}
            tracks={tracks}
            heightClass="h-[340px]"
          />
        </div>

        <div className="panel flex flex-col rounded-xl p-4 xl:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Train Activity &amp; Punctuality
              </h2>
              <p className="text-xs text-slate-400">
                Hourly active movements vs. delayed services
              </p>
            </div>
            <StatusBadge label="Simulated Telemetry" tone="info" />
          </div>
          <div className="h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={activitySeries}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="onTimeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="delayedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="time"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                />
                <YAxis
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="onTime"
                  name="On-Time Trains"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#onTimeGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="delayed"
                  name="Delayed Trains"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  fill="url(#delayedGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Maintenance Timeline + Events + Critical Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Maintenance Schedule Timeline */}
        <div className="panel rounded-xl p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100">
              Maintenance Schedule Timeline
            </h2>
            <span className="font-mono text-[11px] text-slate-400">
              Next 12h
            </span>
          </div>
          <div className="space-y-3">
            {blocks.map((blk) => (
              <div
                key={blk.block_id}
                className="panel-subtle rounded-lg p-3 transition-colors hover:border-slate-600"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-cyan-300">
                    {blk.block_id} · {blk.track_id}
                  </span>
                  <StatusBadge
                    label={blk.status}
                    tone={
                      blk.status === 'conflict'
                        ? 'danger'
                        : blk.status === 'active'
                          ? 'warning'
                          : 'info'
                    }
                  />
                </div>
                <p className="mt-1 text-xs font-medium text-slate-200">
                  {blk.track_name}
                </p>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                  <span>{blk.team_name}</span>
                  <span className="font-mono text-slate-300">
                    {blk.start_time}–{blk.end_time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Operational Events */}
        <div className="panel rounded-xl p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100">
              Recent Operational Events
            </h2>
            <span className="font-mono text-[11px] text-slate-400">
              OCC Log
            </span>
          </div>
          <div className="space-y-3">
            {events.map((evt) => (
              <div
                key={evt.id}
                className="flex gap-3 rounded-lg border border-slate-800/80 bg-slate-900/50 p-3"
              >
                <div
                  className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                    evt.severity === 'critical'
                      ? 'bg-rose-400'
                      : evt.severity === 'warning'
                        ? 'bg-amber-400'
                        : 'bg-cyan-400'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-semibold text-slate-200">
                      {evt.title}
                    </p>
                    <span className="font-mono text-[10px] text-slate-500">
                      {evt.timestamp}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                    {evt.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Critical Alerts & Notifications */}
        <div className="panel rounded-xl p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100">
              Critical Alerts &amp; Notifications
            </h2>
            <ShieldAlert className="h-4 w-4 text-rose-400" />
          </div>
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`rounded-lg border p-3 ${
                  alert.severity === 'critical'
                    ? 'border-rose-500/35 bg-rose-950/20'
                    : 'border-amber-500/30 bg-amber-950/15'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle
                      className={`h-3.5 w-3.5 shrink-0 ${
                        alert.severity === 'critical'
                          ? 'text-rose-400'
                          : 'text-amber-400'
                      }`}
                    />
                    <span className="text-xs font-semibold text-slate-100">
                      {alert.title}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">
                    {alert.timestamp}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                  {alert.detail}
                </p>
                <div className="mt-2.5 flex items-center justify-between">
                  <div className="flex gap-1.5 font-mono text-[10px] text-slate-400">
                    {alert.track_id && (
                      <span className="rounded bg-slate-800 px-1.5 py-0.5">
                        {alert.track_id}
                      </span>
                    )}
                    {alert.train_id && (
                      <span className="rounded bg-slate-800 px-1.5 py-0.5">
                        Train {alert.train_id}
                      </span>
                    )}
                  </div>
                  {alert.acknowledged ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" /> Acknowledged
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAcknowledge(alert.id)}
                      className="rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:border-cyan-500/50 hover:text-cyan-300"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

