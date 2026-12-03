import { useCallback } from 'react';
import { BrainCircuit, Clock, ShieldAlert, Sparkles } from 'lucide-react';
import { StatusBadge } from '../components/common/StatusBadge';
import { ErrorBanner, LoadingState } from '../components/common/StateViews';
import { useAsyncData } from '../hooks/useAsyncData';
import { analyticsService } from '../services';
import type { PredictionSource } from '../types/operations';

export function AIPredictionsPage() {
  const fetchPredictions = useCallback(
    () => analyticsService.getPredictions(),
    []
  );
  const { data, loading, error, reload } = useAsyncData(fetchPredictions);

  if (loading && !data) return <LoadingState />;
  if (error || !data) {
    return (
      <ErrorBanner
        message={error || 'Unable to load AI predictions.'}
        onRetry={reload}
      />
    );
  }

  const sourceBadge = (src: PredictionSource) => (
    <StatusBadge
      label={src === 'trained_model' ? 'Trained Model' : 'Simulated Prediction'}
      tone={src === 'trained_model' ? 'success' : 'warning'}
    />
  );

  return (
    <div className="space-y-6">
      {/* Transparency Banner */}
      <div className="panel flex flex-wrap items-center justify-between gap-3 rounded-xl border-amber-500/30 px-4 py-3">
        <div className="flex items-center gap-2.5 text-xs text-amber-200">
          <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            <strong>Model Provenance Notice:</strong> Predictions below are
            clearly tagged as <strong>Simulated Prediction</strong> until
            trained FastAPI ML inference endpoints are connected.
          </span>
        </div>
        <StatusBadge label="Inference Mode: Simulated" tone="warning" />
      </div>

      {/* Predicted Maintenance Duration & Predicted Train Delays */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="panel rounded-xl p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-slate-100">
                Predicted Maintenance Duration
              </h2>
            </div>
            <span className="text-[11px] text-slate-400">
              Baseline vs. Forecast
            </span>
          </div>

          <div className="space-y-2.5">
            {data.durationPredictions.map((item) => (
              <div
                key={item.id}
                className="panel-subtle rounded-lg p-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-semibold text-cyan-300">
                      {item.track_id}
                    </span>{' '}
                    <span className="font-medium text-slate-100">
                      · {item.maintenance_type}
                    </span>
                  </div>
                  {sourceBadge(item.source)}
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-300">
                  <span>
                    Planned: {item.baseline_hours}h → Predicted:{' '}
                    <strong className="text-cyan-300">
                      {item.predicted_hours}h
                    </strong>
                  </span>
                  <span className="text-slate-400">
                    Confidence: {item.confidence_pct}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel rounded-xl p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BrainCircuit className="h-4 w-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-slate-100">
                Predicted Train Delays
              </h2>
            </div>
            <span className="text-[11px] text-slate-400">
              Corridor Propagation
            </span>
          </div>

          <div className="space-y-2.5">
            {data.delayPredictions.map((pred) => (
              <div
                key={pred.train_id}
                className="panel-subtle rounded-lg p-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-semibold text-cyan-300">
                      {pred.train_id}
                    </span>{' '}
                    <span className="font-medium text-slate-100">
                      {pred.train_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      label={`+${pred.predicted_delay_min} min`}
                      tone={
                        pred.risk_level === 'high'
                          ? 'danger'
                          : pred.risk_level === 'medium'
                            ? 'warning'
                            : 'success'
                      }
                    />
                    {sourceBadge(pred.source)}
                  </div>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  {pred.corridor} · {pred.contributing_factor} (Confidence{' '}
                  {pred.confidence_pct}%)
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Track Failure Risk Indicators */}
      <div className="panel rounded-xl p-4">
        <div className="mb-3 flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-rose-400" />
          <h2 className="text-sm font-semibold text-slate-100">
            Track Failure Risk Indicators
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.failureRisks.map((risk) => (
            <div key={risk.track_id} className="panel-subtle rounded-lg p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-semibold text-cyan-300">
                    {risk.track_id}
                  </span>{' '}
                  <span className="font-semibold text-slate-100">
                    {risk.track_name}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge
                    label={`Risk ${risk.risk_score}/100`}
                    tone={
                      risk.risk_tier === 'critical'
                        ? 'danger'
                        : risk.risk_tier === 'elevated'
                          ? 'warning'
                          : 'success'
                    }
                  />
                  {sourceBadge(risk.source)}
                </div>
              </div>
              <p className="mt-2 text-slate-300">{risk.primary_indicator}</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-2 text-[11px] text-slate-400">
                <span>Action: {risk.recommended_action}</span>
                <span className="font-mono">Conf. {risk.confidence_pct}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Model Performance Metrics */}
      <div className="panel rounded-xl p-4">
        <h2 className="mb-3 text-sm font-semibold text-slate-100">
          Model Performance Metrics
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="px-3 py-2.5">Model</th>
                <th className="px-3 py-2.5">Target</th>
                <th className="px-3 py-2.5">MAE</th>
                <th className="px-3 py-2.5">RMSE</th>
                <th className="px-3 py-2.5">Score</th>
                <th className="px-3 py-2.5">Samples</th>
                <th className="px-3 py-2.5">Provenance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {data.modelMetrics.map((m) => (
                <tr key={m.model_name} className="hover:bg-slate-800/30">
                  <td className="px-3 py-3 font-medium text-slate-100">
                    {m.model_name}
                  </td>
                  <td className="px-3 py-3 text-slate-300">{m.target}</td>
                  <td className="px-3 py-3 font-mono text-slate-200">{m.mae}</td>
                  <td className="px-3 py-3 font-mono text-slate-200">
                    {m.rmse}
                  </td>
                  <td className="px-3 py-3 font-mono text-cyan-300">
                    {m.r2_or_auc}
                  </td>
                  <td className="px-3 py-3 font-mono text-slate-300">
                    {m.training_samples.toLocaleString()}
                  </td>
                  <td className="px-3 py-3">{sourceBadge(m.source)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

