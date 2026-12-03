import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

export type NotificationTone = 'success' | 'warning' | 'error' | 'info';

export interface ToastNotification {
  id: string;
  title: string;
  message?: string;
  tone: NotificationTone;
  timestamp: string;
}

interface NotificationContextValue {
  toasts: ToastNotification[];
  history: ToastNotification[];
  notify: (title: string, tone?: NotificationTone, message?: string) => void;
  dismissToast: (id: string) => void;
  clearHistory: () => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [history, setHistory] = useState<ToastNotification[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (title: string, tone: NotificationTone = 'info', message?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const item: ToastNotification = {
        id,
        title,
        message,
        tone,
        timestamp: new Date().toLocaleTimeString(),
      };
      setToasts((prev) => [item, ...prev].slice(0, 4));
      setHistory((prev) => [item, ...prev].slice(0, 20));
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const clearHistory = useCallback(() => setHistory([]), []);

  return (
    <NotificationContext.Provider
      value={{ toasts, history, notify, dismissToast, clearHistory }}
    >
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2"
      >
        {toasts.map((toast) => (
          <ToastCard
            key={toast.id}
            toast={toast}
            onClose={() => dismissToast(toast.id)}
          />
        ))}
      </div>
    </NotificationContext.Provider>
  );
}

function ToastCard({
  toast,
  onClose,
}: {
  toast: ToastNotification;
  onClose: () => void;
}) {
  const styles: Record<NotificationTone, string> = {
    success: 'border-emerald-500/40 bg-slate-900/95 text-emerald-200',
    warning: 'border-amber-500/40 bg-slate-900/95 text-amber-200',
    error: 'border-rose-500/40 bg-slate-900/95 text-rose-200',
    info: 'border-cyan-500/40 bg-slate-900/95 text-cyan-200',
  };

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'warning'
        ? AlertTriangle
        : toast.tone === 'error'
          ? XCircle
          : Info;

  return (
    <div
      className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 shadow-xl backdrop-blur-md transition-all ${styles[toast.tone]}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-slate-100">{toast.title}</p>
        {toast.message && (
          <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
            {toast.message}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={onClose}
        className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
        aria-label="Dismiss notification"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return ctx;
}

