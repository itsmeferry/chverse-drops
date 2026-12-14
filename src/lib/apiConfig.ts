import { isNativeCapacitor } from './capacitorBridge';

export const GITHUB_RELEASES_LATEST_API =
  'https://api.github.com/repos/itsmeferry/chverse-drops/releases/latest';

export const GITHUB_RELEASES_LIST_API =
  'https://api.github.com/repos/itsmeferry/chverse-drops/releases?per_page=15';

export const DEFAULT_PUBLIC_API_BASE_URL =
  'https://ais-pre-7h2ntupxezpqi64ovb5m5q-207321905197.asia-southeast1.run.app';

const CUSTOM_API_BASE_STORAGE_KEY = 'chverse_custom_api_base_v1';

export class ApiConnectivityError extends Error {
  readonly status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiConnectivityError';
    this.status = status;
  }
}

export class ApiHttpError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiHttpError';
    this.status = status;
  }
}

const UNREACHABLE_TTL_MS = 45_000;
let unreachableBaseCache: { base: string; until: number } | null = null;

export function clearApiReachabilityCache(): void {
  unreachableBaseCache = null;
}

export function isConnectivityFailure(err: unknown): boolean {
  if (err instanceof ApiConnectivityError) return true;
  if (err instanceof DOMException && err.name === 'AbortError') return true;
  if (err instanceof TypeError) return true;
  if (err instanceof Error) {
    const m = err.message.toLowerCase();
    return (
      m.includes('failed to fetch') ||
      m.includes('load failed') ||
      m.includes('networkerror') ||
      m.includes('network request failed') ||
      m.includes('koneksi server timeout') ||
      m.includes('tidak dapat menjangkau') ||
      m.includes('tidak terjangkau') ||
      m.includes('err_')
    );
  }
  return false;
}

export function formatSafeUiError(err: unknown, fallback: string): string {
  if (isConnectivityFailure(err)) {
    return 'Server tidak dapat dijangkau saat ini — mode lokal on-device digunakan otomatis.';
  }
  if (err instanceof Error && err.message.trim()) {
    return err.message;
  }
  return fallback;
}

export function normalizeApiBaseUrl(raw: string): string {
  let cleaned = raw.trim().replace(/\/+$/, '');
  if (!cleaned) return '';
  if (cleaned.endsWith('/api/chvai')) {
    cleaned = cleaned.slice(0, -'/api/chvai'.length);
  }
  return cleaned;
}

export function getCustomApiBaseUrl(): string {
  try {
    const raw = localStorage.getItem(CUSTOM_API_BASE_STORAGE_KEY) ?? '';
    return normalizeApiBaseUrl(raw);
  } catch {
    return '';
  }
}

export function setCustomApiBaseUrl(rawUrl: string): { ok: boolean; normalized: string; error?: string } {
  clearApiReachabilityCache();
  const cleaned = normalizeApiBaseUrl(rawUrl);
  if (!cleaned) {
    try {
      localStorage.removeItem(CUSTOM_API_BASE_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    return { ok: true, normalized: '' };
  }

  try {
    const parsed = new URL(cleaned);
    const isLocalHttp =
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
    if (parsed.protocol !== 'https:' && !isLocalHttp) {
      return {
        ok: false,
        normalized: cleaned,
        error: 'URL Server API wajib menggunakan protokol HTTPS.',
      };
    }
    localStorage.setItem(CUSTOM_API_BASE_STORAGE_KEY, cleaned);
    return { ok: true, normalized: cleaned };
  } catch {
    return {
      ok: false,
      normalized: cleaned,
      error: 'Format URL server tidak valid (contoh: https://api.chverse.app).',
    };
  }
}

export function getEffectiveApiBaseUrl(): string {
  const custom = getCustomApiBaseUrl();
  if (custom) return custom;

  const envBase = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL ?? '');
  if (envBase) return envBase;

  return isNativeCapacitor() ? DEFAULT_PUBLIC_API_BASE_URL : '';
}

/**
 * Resolves a backend API path for Web/Preview (relative `/api/...`)
 * and Capacitor APK builds (`custom override` -> `VITE_API_BASE_URL` -> public fallback).
 */
export function resolveApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const effectiveBase = getEffectiveApiBaseUrl();
  if (!effectiveBase) {
    return normalizedPath;
  }
  return `${effectiveBase}${normalizedPath}`;
}

/**
 * Performs resilient JSON fetch with AbortController timeout and strict Content-Type checks.
 * Distinguishes transport/proxy/CORS failures (`ApiConnectivityError`) from real backend validation (`ApiHttpError`).
 */
export async function apiRequestJson<T>(
  path: string,
  init: RequestInit = {},
  timeoutMs = 3000,
): Promise<T> {
  const effectiveBase = getEffectiveApiBaseUrl();
  if (
    effectiveBase &&
    unreachableBaseCache &&
    unreachableBaseCache.base === effectiveBase &&
    Date.now() < unreachableBaseCache.until
  ) {
    throw new ApiConnectivityError('Server tidak dapat dijangkau — mode lokal on-device aktif.');
  }

  const url = resolveApiUrl(path);
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } catch (err) {
    window.clearTimeout(timeoutId);
    if (effectiveBase) {
      unreachableBaseCache = { base: effectiveBase, until: Date.now() + UNREACHABLE_TTL_MS };
    }
    const msg =
      err instanceof DOMException && err.name === 'AbortError'
        ? 'Koneksi server timeout — mode lokal on-device aktif.'
        : 'Server backend tidak dapat dijangkau — mode lokal on-device aktif.';
    throw new ApiConnectivityError(msg);
  }
  window.clearTimeout(timeoutId);

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  if (!contentType.includes('application/json')) {
    if (effectiveBase) {
      unreachableBaseCache = { base: effectiveBase, until: Date.now() + UNREACHABLE_TTL_MS };
    }
    throw new ApiConnectivityError(
      `Respons server bukan JSON (${response.status}) — mode lokal on-device aktif.`,
      response.status,
    );
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiConnectivityError('Payload JSON dari server tidak valid.', response.status);
  }

  if (!response.ok) {
    const errPayload = (data ?? {}) as { error?: string };
    if (response.status >= 502) {
      throw new ApiConnectivityError(
        errPayload.error || `Server proxy error (HTTP ${response.status}).`,
        response.status,
      );
    }
    throw new ApiHttpError(
      errPayload.error || `Permintaan gagal (HTTP ${response.status}).`,
      response.status,
    );
  }

  if (effectiveBase && unreachableBaseCache?.base === effectiveBase) {
    unreachableBaseCache = null;
  }

  return data as T;
}

export async function probeServerHealth(customBase?: string): Promise<{
  reachable: boolean;
  latencyMs: number;
  url: string;
  version?: string;
}> {
  const started = performance.now();
  const base = customBase !== undefined ? normalizeApiBaseUrl(customBase) : getEffectiveApiBaseUrl();
  const url = base ? `${base}/api/health` : '/api/health';

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 2800);
  try {
    const res = await fetch(url, { signal: controller.signal });
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || !ct.includes('application/json')) {
      if (base) {
        unreachableBaseCache = { base, until: Date.now() + UNREACHABLE_TTL_MS };
      }
      return { reachable: false, latencyMs: Math.round(performance.now() - started), url };
    }
    const payload = (await res.json()) as { ok?: boolean; version?: string };
    const reachable = Boolean(payload.ok);
    if (base) {
      unreachableBaseCache = reachable
        ? null
        : { base, until: Date.now() + UNREACHABLE_TTL_MS };
    }
    return {
      reachable,
      latencyMs: Math.round(performance.now() - started),
      url,
      version: payload.version,
    };
  } catch {
    if (base) {
      unreachableBaseCache = { base, until: Date.now() + UNREACHABLE_TTL_MS };
    }
    return { reachable: false, latencyMs: Math.round(performance.now() - started), url };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
