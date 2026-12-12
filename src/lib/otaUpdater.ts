import { registerPlugin } from '@capacitor/core';
import {
  APP_PACKAGE_ID,
  APP_VERSION,
  ReleaseUpdateInfo,
  validateExternalUrl,
} from '../data/chverseData';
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

interface ChverseUpdaterPlugin {
  getAppInfo(): Promise<NativeAppInfo>;
  checkForUpdate(): Promise<ReleaseUpdateInfo>;
  downloadAndInstall(options: { url: string; fileName: string }): Promise<{
    startedInstaller: boolean;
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
    versionCode: 9,
    packageName: APP_PACKAGE_ID,
    isDebug: false,
  };
}

export async function checkNativeOtaUpdate(): Promise<ReleaseUpdateInfo | null> {
  if (!isNativeCapacitor()) return null;
  try {
    const res = await ChverseUpdater.checkForUpdate();
    if (!res || !res.latestVersion) return null;
    if (res.apkFileName && res.apkFileName.toLowerCase().includes('debug')) {
      return {
        ...res,
        apkDownloadUrl: null,
        apkFileName: null,
      };
    }
    return res;
  } catch {
    return null;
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
  if (safeName.toLowerCase().includes('debug')) {
    onState({
      stage: 'error',
      progress: 0,
      downloadedBytes: 0,
      totalBytes: 0,
      message: 'Paket debug diblokir oleh kebijakan OTA. Hanya Release APK yang diizinkan.',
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
