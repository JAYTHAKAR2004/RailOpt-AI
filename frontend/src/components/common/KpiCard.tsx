import type { ReactNode } from 'react';

export type KpiAccent = 'blue' | 'cyan' | 'green' | 'amber' | 'red';

const ACCENT_RING: Record<KpiAccent, string> = {
  blue: 'text-blue-400 bg-blue-500/10 border-blue-500/25',
  cyan: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/25',
  green: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
  amber: 'text-amber-400 bg-amber-500/10 border-amber-500/25',
  red: 'text-rose-400 bg-rose-500/10 border-rose-500/25',
};

interface KpiCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: ReactNode;
  accent?: KpiAccent;
}

export function KpiCard({
  label,
  value,
  sublabel,
  icon,
  accent = 'cyan',
}: KpiCardProps) {
  return (
    <div className="panel rounded-xl p-4 transition-colors hover:border-slate-500/70">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium uppercase tracking-wider text-slate-400">
            {label}
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-slate-100 tabular-nums">
            {value}
          </p>
          {sublabel && (
            <p className="mt-1 truncate text-xs text-slate-400">{sublabel}</p>
          )}
        </div>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${ACCENT_RING[accent]}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

