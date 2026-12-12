export const GITHUB_RELEASES_LATEST_API =
  'https://api.github.com/repos/itsmeferry/chverse-drops/releases/latest';

export const GITHUB_RELEASES_LIST_API =
  'https://api.github.com/repos/itsmeferry/chverse-drops/releases?per_page=10';

/**
 * Resolves a backend API path for both Web/Preview (relative `/api/...`)
 * and Capacitor APK builds (`VITE_API_BASE_URL` origin + `/api/...`).
 */
export function resolveApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const rawBase = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');
  if (!rawBase) {
    return normalizedPath;
  }

  // Handle cases where VITE_API_BASE_URL includes `/api/chvai` from legacy config.
  if (normalizedPath.startsWith('/api/') && rawBase.endsWith('/api/chvai')) {
    const origin = rawBase.slice(0, -'/api/chvai'.length);
    return `${origin}${normalizedPath}`;
  }

  return `${rawBase}${normalizedPath}`;
}
