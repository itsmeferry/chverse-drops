import { isNativeCapacitor } from './capacitorBridge';

export const GITHUB_RELEASES_LATEST_API =
  'https://api.github.com/repos/itsmeferry/chverse-drops/releases/latest';

export const GITHUB_RELEASES_LIST_API =
  'https://api.github.com/repos/itsmeferry/chverse-drops/releases?per_page=10';

export const DEFAULT_PUBLIC_API_BASE_URL =
  'https://ais-pre-vbs26ryudctlis3p2bozln-355610371621.asia-southeast1.run.app';

/**
 * Resolves a backend API path for Web/Preview (relative `/api/...`)
 * and Capacitor APK builds (`VITE_API_BASE_URL` or public backend fallback + `/api/...`).
 */
export function resolveApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const rawBase = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');
  const effectiveBase = rawBase || (isNativeCapacitor() ? DEFAULT_PUBLIC_API_BASE_URL : '');
  if (!effectiveBase) {
    return normalizedPath;
  }

  // Handle legacy `/api/chvai` suffix if present in VITE_API_BASE_URL.
  if (normalizedPath.startsWith('/api/') && effectiveBase.endsWith('/api/chvai')) {
    const origin = effectiveBase.slice(0, -'/api/chvai'.length);
    return `${origin}${normalizedPath}`;
  }

  return `${effectiveBase}${normalizedPath}`;
}
