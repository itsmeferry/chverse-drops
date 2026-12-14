import { registerPlugin } from '@capacitor/core';
import {
  APP_PACKAGE_ID,
  APP_VERSION,
  ReleaseUpdateInfo,
  validateExternalUrl,
} from '../data/chverseData';
import { NativeDynamicPalette } from '../theme/materialYou';
import { isNativeCapacitor } from './capacitorBridge';

export type OtaDownloadStage =
  | 'idle'
  | 'downloading'
  | 'verifying'
  | 'permission_required'
  | 'installing'
  | 'completed'
  | 'error';

export interface OtaDownloadState {
  stage: OtaDownloadStage;
  progress: number;
  downloadedBytes: number;
  totalBytes: number;
  message: string;
}

export interface NativeAppInfo {
  versionName: string;
  versionCode: number;
  packageName: string;
  isDebug: boolean;
}

export type DeviceNotificationPermissionState = 'granted' | 'denied' | 'prompt' | 'unsupported';

interface ChverseUpdaterPlugin {
  getAppInfo(): Promise<NativeAppInfo>;
  checkForUpdate(): Promise<ReleaseUpdateInfo>;
  getDynamicSystemPalette(): Promise<NativeDynamicPalette>;
  checkNotificationPermission(): Promise<{ granted: boolean; state: string }>;
  requestNotificationPermission(): Promise<{ granted: boolean; state: string }>;
  postLiveUpdateAlert(options: {
    title: string;
    message: string;
    statusTag?: string;
    severity?: 'info' | 'warning' | 'critical';
    targetDest?: string;
  }): Promise<{ posted: boolean }>;
  enterMonitorPip(): Promise<{ entered: boolean }>;
  handoffContinueUrl(options: {
    url: string;
    title?: string;
    note?: string;
  }): Promise<{ shared: boolean }>;
  downloadAndInstall(options: {
    url: string;
    fileName: string;
    silentPreload?: boolean;
  }): Promise<{
    startedInstaller: boolean;
    preloaded?: boolean;
    permissionRequested?: boolean;
    filePath?: string;
  }>;
  addListener(
    eventName: 'otaDownloadProgress',
    listenerFunc: (event: OtaDownloadState) => void,
  ): Promise<{ remove: () => Promise<void> }>;
}

const ChverseUpdater = registerPlugin<ChverseUpdaterPlugin>('ChverseUpdater');

export const INITIAL_OTA_DOWNLOAD_STATE: OtaDownloadState = {
  stage: 'idle',
  progress: 0,
  downloadedBytes: 0,
  totalBytes: 0,
  message: '',
};

export function formatApkBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let idx = 0;
  let value = bytes;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx += 1;
  }
  return `${value >= 10 || idx === 0 ? value.toFixed(idx === 0 ? 0 : 1) : value.toFixed(2)} ${units[idx]}`;
}

export async function getNativeAppInfo(): Promise<NativeAppInfo> {
  if (isNativeCapacitor()) {
    try {
      return await ChverseUpdater.getAppInfo();
    } catch {
      // Fallback below
    }
  }
  return {
    versionName: APP_VERSION,
    versionCode: 13,
    packageName: APP_PACKAGE_ID,
    isDebug: false,
  };
}

export function isDebugApkReference(url?: string | null, fileName?: string | null): boolean {
  const u = (url ?? '').toLowerCase();
  const f = (fileName ?? '').toLowerCase();
  return u.includes('debug') || f.includes('debug');
}

export function resolveSafeReleaseAsset(
  latestVersion: string,
  apkDownloadUrl?: string | null,
  apkFileName?: string | null,
): { url: string | null; fileName: string } {
  const cleanVersion = latestVersion.trim().replace(/^v/i, '');
  const fallbackName = `chverse-drops-v${cleanVersion}-release.apk`;
  const fallbackUrl = `https://github.com/itsmeferry/chverse-drops/releases/download/v${cleanVersion}/${fallbackName}`;

  if (
    apkDownloadUrl &&
    validateExternalUrl(apkDownloadUrl).isHttps &&
    !isDebugApkReference(apkDownloadUrl, apkFileName)
  ) {
    const cleanName =
      apkFileName && !apkFileName.toLowerCase().includes('debug')
        ? apkFileName.trim()
        : fallbackName;
    return { url: apkDownloadUrl, fileName: cleanName };
  }

  return cleanVersion ? { url: fallbackUrl, fileName: fallbackName } : { url: null, fileName: fallbackName };
}

export async function getNativeDynamicSystemPalette(): Promise<NativeDynamicPalette | null> {
  if (!isNativeCapacitor()) return null;
  try {
    const res = await ChverseUpdater.getDynamicSystemPalette();
    return res?.supported ? res : null;
  } catch {
    return null;
  }
}

export async function postNativeLiveUpdateAlert(options: {
  title: string;
  message: string;
  statusTag?: string;
  severity?: 'info' | 'warning' | 'critical';
  targetDest?: string;
}): Promise<boolean> {
  if (!isNativeCapacitor()) return false;
  try {
    const res = await ChverseUpdater.postLiveUpdateAlert(options);
    return Boolean(res?.posted);
  } catch {
    return false;
  }
}

export async function checkDeviceNotificationPermission(): Promise<DeviceNotificationPermissionState> {
  if (isNativeCapacitor()) {
    try {
      const res = await ChverseUpdater.checkNotificationPermission();
      if (res?.granted) return 'granted';
      if (res?.state === 'denied') return 'denied';
      return 'prompt';
    } catch {
      return 'prompt';
    }
  }
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  return 'prompt';
}

export async function requestDeviceNotificationPermission(): Promise<DeviceNotificationPermissionState> {
  if (isNativeCapacitor()) {
    try {
      const res = await ChverseUpdater.requestNotificationPermission();
      if (res?.granted) return 'granted';
      if (res?.state === 'denied') return 'denied';
      return 'prompt';
    } catch {
      return 'denied';
    }
  }
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const perm = await Notification.requestPermission();
    if (perm === 'granted') return 'granted';
    if (perm === 'denied') return 'denied';
    return 'prompt';
  } catch {
    return 'denied';
  }
}

export async function dispatchDevicePushNotification(options: {
  title: string;
  message: string;
  statusTag?: string;
  severity?: 'info' | 'warning' | 'critical';
  targetDest?: string;
}): Promise<boolean> {
  if (isNativeCapacitor()) {
    return postNativeLiveUpdateAlert(options);
  }
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }
  try {
    const icon = '/chverse_launcher_master.png';
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration().catch(() => undefined);
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(options.title, {
          body: options.message,
          icon,
          badge: icon,
          tag: options.statusTag || 'chverse-live-alert',
        });
        return true;
      }
    }
    new Notification(options.title, {
      body: options.message,
      icon,
      tag: options.statusTag || 'chverse-live-alert',
    });
    return true;
  } catch {
    return false;
  }
}

export async function enterNativeMonitorPip(): Promise<boolean> {
  if (!isNativeCapacitor()) return false;
  try {
    const res = await ChverseUpdater.enterMonitorPip();
    return Boolean(res?.entered);
  } catch {
    return false;
  }
}

export async function handoffContinueUrl(options: {
  url: string;
  title?: string;
  note?: string;
}): Promise<boolean> {
  if (isNativeCapacitor()) {
    try {
      const res = await ChverseUpdater.handoffContinueUrl(options);
      return Boolean(res?.shared);
    } catch {
      // Fallback below
    }
  }
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: options.title || 'CHVerse Drops Handoff',
        text: options.note || '',
        url: options.url,
      });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export async function checkNativeOtaUpdate(): Promise<ReleaseUpdateInfo | null> {
  if (!isNativeCapacitor()) return null;
  try {
    const res = await ChverseUpdater.checkForUpdate();
    if (!res || !res.latestVersion) return null;
    if (isDebugApkReference(res.apkDownloadUrl, res.apkFileName)) {
      const safe = res.updateAvailable
        ? resolveSafeReleaseAsset(res.latestVersion, null, null)
        : { url: null, fileName: '' };
      return {
        ...res,
        apkDownloadUrl: safe.url,
        apkFileName: safe.url ? safe.fileName : null,
      };
    }
    if (res.updateAvailable && !res.apkDownloadUrl) {
      const safe = resolveSafeReleaseAsset(res.latestVersion, null, null);
      return {
        ...res,
        apkDownloadUrl: safe.url,
        apkFileName: safe.url ? safe.fileName : null,
      };
    }
    return res;
  } catch {
    return null;
  }
}

export async function preloadReleaseApkSilently(
  downloadUrl: string,
  fileName: string,
): Promise<boolean> {
  if (!isNativeCapacitor()) return false;
  const check = validateExternalUrl(downloadUrl);
  if (!check.valid || !check.isHttps || isDebugApkReference(downloadUrl, fileName)) {
    return false;
  }
  try {
    const res = await ChverseUpdater.downloadAndInstall({
      url: downloadUrl,
      fileName,
      silentPreload: true,
    });
    return Boolean(res?.preloaded || res?.filePath);
  } catch {
    return false;
  }
}

export async function downloadAndInstallReleaseApk(
  downloadUrl: string,
  fileName: string,
  onState: (state: OtaDownloadState) => void,
): Promise<void> {
  const urlCheck = validateExternalUrl(downloadUrl);
  if (!urlCheck.valid || !urlCheck.isHttps) {
    onState({
      stage: 'error',
      progress: 0,
      downloadedBytes: 0,
      totalBytes: 0,
      message: urlCheck.warningReason || 'URL download APK wajib HTTPS.',
    });
    return;
  }

  const safeName = (fileName || 'chverse-drops-release.apk').trim();
  if (isDebugApkReference(downloadUrl, safeName)) {
    onState({
      stage: 'error',
      progress: 0,
      downloadedBytes: 0,
      totalBytes: 0,
      message: 'Paket debug diblokir oleh kebijakan Pembaruan Aplikasi. Hanya Release APK yang diizinkan.',
    });
    return;
  }

  if (isNativeCapacitor()) {
    let listenerHandle: { remove: () => Promise<void> } | null = null;
    try {
      onState({
        stage: 'downloading',
        progress: 0,
        downloadedBytes: 0,
        totalBytes: 0,
        message: `Menghubungkan ke server rilis untuk ${safeName}...`,
      });

      listenerHandle = await ChverseUpdater.addListener('otaDownloadProgress', (evt) => {
        onState({
          stage: evt.stage || 'downloading',
          progress: typeof evt.progress === 'number' ? evt.progress : 0,
          downloadedBytes: typeof evt.downloadedBytes === 'number' ? evt.downloadedBytes : 0,
          totalBytes: typeof evt.totalBytes === 'number' ? evt.totalBytes : 0,
          message: evt.message || '',
        });
      });

      const result = await ChverseUpdater.downloadAndInstall({
        url: downloadUrl,
        fileName: safeName,
        silentPreload: false,
      });

      if (result.startedInstaller) {
        onState({
          stage: 'completed',
          progress: 100,
          downloadedBytes: 0,
          totalBytes: 0,
          message: 'Installer Android dibuka. Silakan ketuk Install / Update untuk menyelesaikan.',
        });
      } else if (result.permissionRequested) {
        onState({
          stage: 'permission_required',
          progress: 100,
          downloadedBytes: 0,
          totalBytes: 0,
          message:
            'Izin "Install unknown apps" diperlukan. Aktifkan izin lalu kembali ke aplikasi untuk melanjutkan instalasi.',
        });
      }
    } catch (err) {
      onState({
        stage: 'error',
        progress: 0,
        downloadedBytes: 0,
        totalBytes: 0,
        message:
          err instanceof Error
            ? err.message
            : 'Gagal mengunduh atau memasang Release APK secara langsung.',
      });
    } finally {
      if (listenerHandle) {
        await listenerHandle.remove().catch(() => undefined);
      }
    }
    return;
  }

  // Web / Mobile browser direct download without bouncing through PhishingGuardModal
  onState({
    stage: 'downloading',
    progress: 100,
    downloadedBytes: 0,
    totalBytes: 0,
    message: `Memulai unduhan ${safeName} langsung di browser...`,
  });

  const anchor = document.createElement('a');
  anchor.href = downloadUrl;
  anchor.download = safeName;
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  onState({
    stage: 'completed',
    progress: 100,
    downloadedBytes: 0,
    totalBytes: 0,
    message: `Unduhan ${safeName} dimulai. Buka file APK setelah selesai untuk memasang pembaruan.`,
  });
}
