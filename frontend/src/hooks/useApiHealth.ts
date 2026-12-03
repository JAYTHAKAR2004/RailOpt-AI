import { useCallback, useEffect, useState } from 'react';
import { checkBackendHealth, type ApiHealthStatus } from '../services/apiClient';

export function useApiHealth(pollIntervalMs = 30000) {
  const [health, setHealth] = useState<ApiHealthStatus>({
    connected: false,
    baseUrl: 'http://localhost:8000',
    latencyMs: null,
    checkedAt: '—',
  });
  const [checking, setChecking] = useState<boolean>(false);

  const refresh = useCallback(async () => {
    setChecking(true);
    const status = await checkBackendHealth();
    setHealth(status);
    setChecking(false);
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => {
      void refresh();
    }, pollIntervalMs);
    return () => window.clearInterval(timer);
  }, [pollIntervalMs, refresh]);

  return { health, checking, refresh };
}

