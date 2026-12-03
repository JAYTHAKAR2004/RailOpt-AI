import { useEffect, useState } from 'react';
import { Bell, Menu, Radio, RefreshCw, ShieldCheck } from 'lucide-react';
import { useNotifications } from '../../hooks/NotificationContext';
import type { ApiHealthStatus } from '../../services/apiClient';

interface TopbarProps {
  pageTitle: string;
  onOpenMobileMenu: () => void;
  apiHealth: ApiHealthStatus;
  onRefreshHealth: () => void;
}

export function Topbar({
  pageTitle,
  onOpenMobileMenu,
  apiHealth,
  onRefreshHealth,
}: TopbarProps) {
  const [clock, setClock] = useState<string>(() =>
    new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { history, clearHistory } = useNotifications();

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(
        new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800/80 bg-[#080d19]/90 px-4 backdrop-blur-md lg:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-sm font-semibold tracking-tight text-slate-100 sm:text-base">
            {pageTitle}
          </h1>
          <p className="hidden text-[11px] text-slate-400 sm:block">
            Western–Central Corridor Operations Control Center
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* API connection indicator */}
        <button
          type="button"
          onClick={onRefreshHealth}
          title={`FastAPI endpoint: ${apiHealth.baseUrl} (click to re-check)`}
          className={`hidden items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors sm:inline-flex ${
            apiHealth.connected
              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
              : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
          }`}
        >
          <Radio className="h-3.5 w-3.5" />
          <span>
            {apiHealth.connected
              ? `API Connected (${apiHealth.latencyMs}ms)`
              : 'Demo Mode (API Offline)'}
          </span>
          <RefreshCw className="h-3 w-3 opacity-70" />
        </button>

        {/* Live OCC clock */}
        <div className="hidden items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 font-mono text-xs text-slate-300 md:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
          <span className="tabular-nums">{clock}</span>
        </div>

        {/* Notifications popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            className="relative rounded-lg border border-slate-800 bg-slate-900/80 p-2 text-slate-300 transition-colors hover:border-slate-700 hover:text-cyan-300"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {history.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-cyan-500 px-1 font-mono text-[10px] font-bold text-slate-950">
                {history.length}
              </span>
            )}
          </button>

          {drawerOpen && (
            <div className="panel absolute right-0 mt-2 w-80 rounded-xl border border-slate-700/80 p-3 shadow-2xl">
              <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Session Notifications
                </span>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={clearHistory}
                    className="text-[11px] text-cyan-400 hover:text-cyan-300"
                  >
                    Clear
                  </button>
                )}
              </div>
              {history.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  No recent session notifications.
                </p>
              ) : (
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-slate-800 bg-slate-900/70 p-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-200">
                          {item.title}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500">
                          {item.timestamp}
                        </span>
                      </div>
                      {item.message && (
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {item.message}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Operator badge */}
        <div className="hidden items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 sm:flex">
          <ShieldCheck className="h-4 w-4 text-cyan-400" />
          <div className="leading-tight">
            <p className="text-[11px] font-semibold text-slate-200">A. Sharma</p>
            <p className="text-[10px] text-slate-400">Controller</p>
          </div>
        </div>
      </div>
    </header>
  );
}

