import { useState, type FormEvent } from 'react';
import { Bell, Monitor, Radio, RefreshCw, Save, Server, User } from 'lucide-react';
import { StatusBadge } from '../components/common/StatusBadge';
import { DEFAULT_SYSTEM_SETTINGS } from '../data/mockOperationsData';
import { useApiHealth } from '../hooks/useApiHealth';
import { useNotifications } from '../hooks/NotificationContext';
import { getStoredApiBaseUrl, setStoredApiBaseUrl } from '../services/apiClient';
import type { SystemSettings } from '../types/operations';

export function SettingsPage() {
  const { notify } = useNotifications();
  const { health, checking, refresh } = useApiHealth(60000);
  const [settings, setSettings] = useState<SystemSettings>(() => ({
    ...DEFAULT_SYSTEM_SETTINGS,
    api_base_url: getStoredApiBaseUrl(),
  }));

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    setStoredApiBaseUrl(settings.api_base_url);
    void refresh();
    notify(
      'Settings saved',
      'success',
      `API base URL set to ${settings.api_base_url}`
    );
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* User Profile */}
        <div className="panel rounded-xl p-5">
          <div className="mb-4 flex items-center gap-2">
            <User className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              User Profile
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            <label className="space-y-1">
              <span className="text-slate-400">Operator Name</span>
              <input
                type="text"
                value={settings.operator_name}
                onChange={(e) =>
                  setSettings({ ...settings, operator_name: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Role</span>
              <input
                type="text"
                value={settings.operator_role}
                onChange={(e) =>
                  setSettings({ ...settings, operator_role: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Email</span>
              <input
                type="email"
                value={settings.operator_email}
                onChange={(e) =>
                  setSettings({ ...settings, operator_email: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Control Center</span>
              <input
                type="text"
                value={settings.control_center}
                onChange={(e) =>
                  setSettings({ ...settings, control_center: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
              />
            </label>
          </div>
        </div>

        {/* API Connection Status & System Configuration */}
        <div className="panel rounded-xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-slate-100">
                FastAPI Backend &amp; Connection Status
              </h2>
            </div>
            <StatusBadge
              label={health.connected ? 'Connected' : 'Offline (Demo Mode)'}
              tone={health.connected ? 'success' : 'warning'}
            />
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <span className="text-slate-400">FastAPI Base URL</span>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={settings.api_base_url}
                  onChange={(e) =>
                    setSettings({ ...settings, api_base_url: e.target.value })
                  }
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-slate-100"
                />
                <button
                  type="button"
                  disabled={checking}
                  onClick={() => void refresh()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 font-medium text-slate-200 hover:border-cyan-500/50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`}
                  />
                  Test
                </button>
              </div>
            </label>

            <div className="panel-subtle flex flex-wrap items-center justify-between gap-2 rounded-lg p-3">
              <div className="flex items-center gap-2 text-slate-300">
                <Radio className="h-3.5 w-3.5 text-cyan-400" />
                <span>Last checked: {health.checkedAt}</span>
              </div>
              <span className="font-mono text-slate-400">
                {health.connected
                  ? `Latency: ${health.latencyMs} ms`
                  : health.error || 'Using structured mock data'}
              </span>
            </div>

            <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2.5">
              <span className="text-slate-200">
                Enable Demonstration Fallback when Backend Offline
              </span>
              <input
                type="checkbox"
                checked={settings.demo_mode_fallback}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    demo_mode_fallback: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-cyan-500"
              />
            </label>
          </div>
        </div>

        {/* Display Preferences */}
        <div className="panel rounded-xl p-5">
          <div className="mb-4 flex items-center gap-2">
            <Monitor className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Display Preferences
            </h2>
          </div>
          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2.5">
              <span className="text-slate-200">Compact Data Table Rows</span>
              <input
                type="checkbox"
                checked={settings.compact_tables}
                onChange={(e) =>
                  setSettings({ ...settings, compact_tables: e.target.checked })
                }
                className="h-4 w-4 accent-cyan-500"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-slate-400">
                Telemetry Auto-Refresh Interval (seconds)
              </span>
              <select
                value={settings.auto_refresh_seconds}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    auto_refresh_seconds: Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
              >
                <option value={15}>15 seconds</option>
                <option value={30}>30 seconds</option>
                <option value={60}>60 seconds</option>
              </select>
            </label>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="panel rounded-xl p-5">
          <div className="mb-4 flex items-center gap-2">
            <Bell className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Notification Settings
            </h2>
          </div>
          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2.5">
              <span className="text-slate-200">
                Alert on Critical Block Conflicts
              </span>
              <input
                type="checkbox"
                checked={settings.notify_critical_conflicts}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    notify_critical_conflicts: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-cyan-500"
              />
            </label>
            <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2.5">
              <span className="text-slate-200">
                Notify on Maintenance Status Changes
              </span>
              <input
                type="checkbox"
                checked={settings.notify_maintenance_updates}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    notify_maintenance_updates: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-cyan-500"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-slate-400">
                Delay Alert Threshold (minutes)
              </span>
              <input
                type="number"
                min={1}
                max={60}
                value={settings.notify_delay_threshold_min}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    notify_delay_threshold_min: Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-slate-100"
              />
            </label>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-cyan-500"
        >
          <Save className="h-4 w-4" />
          Save Configuration
        </button>
      </div>
    </form>
  );
}

