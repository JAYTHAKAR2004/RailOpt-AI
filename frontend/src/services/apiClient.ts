import axios, { AxiosError } from 'axios';

const DEFAULT_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const STORAGE_KEY = 'railopt_api_base_url';

export function getStoredApiBaseUrl(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) || DEFAULT_BASE_URL;
  } catch {
    return DEFAULT_BASE_URL;
  }
}

export function setStoredApiBaseUrl(url: string): void {
  const normalized = url.trim().replace(/\/+$/, '') || DEFAULT_BASE_URL;
  apiClient.defaults.baseURL = normalized;
  try {
    localStorage.setItem(STORAGE_KEY, normalized);
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export const apiClient = axios.create({
  baseURL: getStoredApiBaseUrl(),
  timeout: 4500,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface ApiHealthStatus {
  connected: boolean;
  baseUrl: string;
  latencyMs: number | null;
  checkedAt: string;
  error?: string;
}

export async function checkBackendHealth(): Promise<ApiHealthStatus> {
  const started = performance.now();
  const baseUrl = apiClient.defaults.baseURL || DEFAULT_BASE_URL;
  try {
    await apiClient.get('/health');
    return {
      connected: true,
      baseUrl,
      latencyMs: Math.round(performance.now() - started),
      checkedAt: new Date().toLocaleTimeString(),
    };
  } catch (err) {
    const axiosErr = err as AxiosError;
    return {
      connected: false,
      baseUrl,
      latencyMs: null,
      checkedAt: new Date().toLocaleTimeString(),
      error: axiosErr.message || 'Backend unreachable',
    };
  }
}

