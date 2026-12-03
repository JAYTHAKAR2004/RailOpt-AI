import { useCallback, useState } from 'react';
import { CheckCircle2, Cpu, Loader2, Play, ShieldCheck } from 'lucide-react';
import { KpiCard } from '../components/common/KpiCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { ErrorBanner, LoadingState } from '../components/common/StateViews';
import { useAsyncData } from '../hooks/useAsyncData';
import { useNotifications } from '../hooks/NotificationContext';
import { optimizationService } from '../services';
import type { OptimizationResult } from '../types/operations';

export function OptimizationCenterPage() {
  const { notify } = useNotifications();
  const fetchLatest = useCallback(
    () => optimizationService.getLatestResult(),
    []
  );
  const { data: initialResult, loading, error, reload } =
    useAsyncData(fetchLatest);

  const [overrideResult, setOverrideResult] =
    useState<OptimizationResult | null>(null);
  const [running, setRunning] = useState(false);

  const result = overrideResult || initialResult;

  const handleRunOptimization = async () => {
    setRunning(true);
    try {
      const next = await optimizationService.runOptimization();
      setOverrideResult(next);
      notify(
        next.source === 'backend'
          ? 'Backend optimization complete'
          : 'Demonstration optimization complete',
        next.source === 'backend' ? 'success' : 'info',
        `Solver finished in ${next.solve_time_ms} ms (${next.metrics.total_conflicts_after} remaining conflicts).`
      );
    } finally {
      setRunning(false);
    }
  };

  if (loading && !result) return <LoadingState />;
  if (error || !result) {
    return (
      <ErrorBanner
        message={error || 'Unable to load optimization center.'}
        onRetry={reload}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Prominent Run Optimization Action */}
      <div className="panel flex flex-wrap items-center justify-between gap-4 rounded-xl p-5">
        <div className="max-w-2xl space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              label={
                result.source === 'backend'
                  ? 'Live Backend Solver Result'
                  : 'Demonstration Data (Backend Offline)'
              }
              tone={result.source === 'backend' ? 'success' : 'warning'}
            />
            <span className="font-mono text-[11px] text-slate-400">
              Run ID: {result.run_id} · {result.solve_time_ms} ms
            </span>
          </div>
          <h2 className="text-base font-semibold text-slate-100">
            Optimization Objective
          </h2>
          <p className="text-xs leading-relaxed text-slate-300">
            {result.objective}
          </p>
        </div>

        <button
          type="button"
          disabled={running}
          onClick={() => void handleRunOptimization()}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-950/50 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {running ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4 fill-current" />
          )}
          {running ? 'Running Solver...' : 'Run Optimization'}
        </button>
      </div>

      {/* Impact Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          label="Estimated Train Delays"
          value={`${result.metrics.estimated_train_delay_before_min}m → ${result.metrics.estimated_train_delay_after_min}m`}
          sublabel="Total corridor delay reduction"
          icon={<Cpu className="h-4 w-4" />}
          accent="green"
        />
        <KpiCard
          label="Maintenance Completion"
          value={`${result.metrics.maintenance_completion_before_hrs}h → ${result.metrics.maintenance_completion_after_hrs}h`}
          sublabel="Total possession horizon"
          icon={<CheckCircle2 className="h-4 w-4" />}
          accent="cyan"
        />
        <KpiCard
          label="Conflict Statistics"
          value={`${result.metrics.total_conflicts_before} → ${result.metrics.total_conflicts_after}`}
          sublabel="Resolved block/train overlaps"
          icon={<ShieldCheck className="h-4 w-4" />}
          accent="blue"
        />
      </div>

      {/* Constraints + Schedule Comparison */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="panel rounded-xl p-4 xl:col-span-4">
          <h3 className="text-sm font-semibold text-slate-100">
            Scheduling Constraints
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Active solver rules enforced during window allocation
          </p>
          <div className="mt-4 space-y-2.5">
            {result.constraints.map((c) => (
              <div
                key={c.id}
                className="panel-subtle flex items-start justify-between gap-2 rounded-lg p-3 text-xs"
              >
                <div>
                  <p className="font-medium text-slate-200">{c.label}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-cyan-400">
                    {c.value}
                  </p>
                </div>
                <StatusBadge
                  label={c.enforced ? 'Enforced' : 'Disabled'}
                  tone={c.enforced ? 'success' : 'neutral'}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="panel rounded-xl p-4 xl:col-span-8">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">
                Current Schedule vs. Proposed Optimized Schedule
              </h3>
              <p className="text-xs text-slate-400">
                {result.source === 'backend'
                  ? 'Verified backend solver output'
                  : 'Demonstration schedule comparison — connect FastAPI solver for live optimization'}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="px-3 py-2.5">Block / Track</th>
                  <th className="px-3 py-2.5">Team</th>
                  <th className="px-3 py-2.5">Current Schedule</th>
                  <th className="px-3 py-2.5">Proposed Optimized</th>
                  <th className="px-3 py-2.5">Delay Impact</th>
                  <th className="px-3 py-2.5">Conflicts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {result.schedule_comparison.map((row) => (
                  <tr key={row.block_id} className="hover:bg-slate-800/30">
                    <td className="px-3 py-3">
                      <div className="font-mono font-semibold text-cyan-300">
                        {row.block_id} · {row.track_id}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {row.track_name}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-slate-300">{row.team_name}</td>
                    <td className="px-3 py-3 font-mono text-rose-300">
                      {row.current_window}
                    </td>
                    <td className="px-3 py-3 font-mono text-emerald-300">
                      {row.proposed_window}
                    </td>
                    <td className="px-3 py-3 font-mono">
                      <span className="text-slate-400">
                        {row.delay_impact_before_min}m
                      </span>{' '}
                      →{' '}
                      <span className="text-emerald-300">
                        {row.delay_impact_after_min}m
                      </span>
                    </td>
                    <td className="px-3 py-3 font-mono">
                      <span className="text-rose-400">
                        {row.conflicts_before}
                      </span>{' '}
                      →{' '}
                      <span className="text-emerald-400">
                        {row.conflicts_after}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

