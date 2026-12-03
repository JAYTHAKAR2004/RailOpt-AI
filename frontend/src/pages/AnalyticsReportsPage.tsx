import { useCallback } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatusBadge } from '../components/common/StatusBadge';
import { ErrorBanner, LoadingState } from '../components/common/StateViews';
import { useAsyncData } from '../hooks/useAsyncData';
import { useNotifications } from '../hooks/NotificationContext';
import { analyticsService } from '../services';

export function AnalyticsReportsPage() {
  const { notify } = useNotifications();
  const fetchAnalytics = useCallback(
    () => analyticsService.getAnalyticsOverview(),
    []
  );
  const { data, loading, error, reload } = useAsyncData(fetchAnalytics);

  if (loading && !data) return <LoadingState />;
  if (error || !data) {
    return (
      <ErrorBanner
        message={error || 'Unable to load analytics & reports.'}
        onRetry={reload}
      />
    );
  }

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    notify('Report exported', 'success', `Downloaded ${filename}`);
  };

  const handleExportCsv = () => {
    const header = 'Metric,Before Optimization,After Optimization,Unit';
    const rows = data.efficiency_comparison.map(
      (r) => `"${r.metric}",${r.before},${r.after},"${r.unit}"`
    );
    downloadFile(
      'railopt-efficiency-report.csv',
      [header, ...rows].join('\n'),
      'text/csv;charset=utf-8;'
    );
  };

  const handleExportJson = () => {
    downloadFile(
      'railopt-analytics-report.json',
      JSON.stringify(data, null, 2),
      'application/json'
    );
  };

  return (
    <div className="space-y-6">
      {/* Export Toolbar */}
      <div className="panel flex flex-wrap items-center justify-between gap-3 rounded-xl p-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Operational Performance &amp; Optimization Analytics
          </h2>
          <p className="text-xs text-slate-400">
            Train delay trends, track utilization, maintenance KPIs, and
            before-vs-after efficiency reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-500/50 hover:text-cyan-300"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-cyan-500"
          >
            <Download className="h-3.5 w-3.5" />
            Download JSON Report
          </button>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Train Delay Analysis */}
        <div className="panel rounded-xl p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-100">
              Train Delay Analysis (Before vs. After Optimization)
            </h3>
            <StatusBadge label="Minutes" tone="info" />
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.delay_by_hour}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="hour"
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
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="baseline_min"
                  name="Baseline Delay (min)"
                  stroke="#f43f5e"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="optimized_min"
                  name="Optimized Delay (min)"
                  stroke="#10b981"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Track Utilization */}
        <div className="panel rounded-xl p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-100">
              Track Utilization by Section (%)
            </h3>
            <StatusBadge label="Capacity Load" tone="info" />
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.track_utilization}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="track_id"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                />
                <YAxis
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="utilization_pct"
                  name="Utilization %"
                  fill="#06b6d4"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Maintenance Performance */}
        <div className="panel rounded-xl p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-100">
              Maintenance Window Performance
            </h3>
            <StatusBadge label="6-Month Trend" tone="success" />
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.maintenance_performance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="month"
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
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="completed"
                  name="Completed Blocks"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="on_time_pct"
                  name="On-Time Handback %"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Before vs After Efficiency Comparison */}
        <div className="panel rounded-xl p-4">
          <h3 className="mb-3 text-sm font-semibold text-slate-100">
            Scheduling Efficiency: Before vs. After Optimization
          </h3>
          <div className="space-y-3">
            {data.efficiency_comparison.map((row) => (
              <div
                key={row.metric}
                className="panel-subtle flex items-center justify-between rounded-lg p-3 text-xs"
              >
                <div>
                  <p className="font-medium text-slate-200">{row.metric}</p>
                  <p className="text-[11px] text-slate-400">Unit: {row.unit}</p>
                </div>
                <div className="flex items-center gap-3 font-mono">
                  <span className="text-rose-300">
                    {row.before} {row.unit}
                  </span>
                  <span className="text-slate-500">→</span>
                  <span className="font-semibold text-emerald-300">
                    {row.after} {row.unit}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

