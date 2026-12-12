import { App as CapApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { StatusBar, Style } from '@capacitor/status-bar';
import { validateExternalUrl } from '../data/chverseData';

/**
 * Safe check for Capacitor native runtime so browser & AI Studio Preview
 * never invoke native-only bridge plugins.
 */
export function isNativeCapacitor(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

/**
 * Opens verified HTTPS links in Chrome Custom Tabs via @capacitor/browser on native,
 * or standard anchor navigation in Web/Preview (never window.open).
 */
export async function openExternalUrl(rawUrl: string): Promise<void> {
  const check = validateExternalUrl(rawUrl);
  if (!check.valid) return;

  if (isNativeCapacitor()) {
    try {
      await Browser.open({ url: rawUrl });
      return;
    } catch {
      // Fallback below if Browser plugin unavailable
    }
  }

  const anchor = document.createElement('a');
  anchor.href = rawUrl;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.click();
}

/**
 * Syncs Android status bar foreground icon brightness with active Light/Dark theme.
 */
export async function syncNativeStatusBar(isDarkTheme: boolean): Promise<void> {
  if (!isNativeCapacitor()) return;
  try {
    await StatusBar.setStyle({
      style: isDarkTheme ? Style.Dark : Style.Light,
    });
  } catch {
    // Ignore on platforms where StatusBar plugin calls are unsupported
  }
}

/**
 * Subtle tactile feedback on Capacitor native Android; no-op in Web/Preview.
 */
export async function triggerLightHaptic(): Promise<void> {
  if (!isNativeCapacitor()) return;
  try {
    if (
      typeof window !== 'undefined' &&
      window.localStorage?.getItem('chverse_haptics_enabled_v1') === 'false'
    ) {
      return;
    }
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    // Ignore if device vibrators or haptics are disabled
  }
}

/**
 * Registers hardware Android Back button listener on native runtime.
 * Callback returns `true` when navigation/modal consumed the press,
 * or `false` to exit the app cleanly.
 */
export function registerNativeBackButton(onBackPress: () => boolean): () => void {
  if (!isNativeCapacitor()) {
    return () => undefined;
  }

  let disposed = false;
  let listenerHandle: { remove: () => Promise<void> } | null = null;

  CapApp.addListener('backButton', ({ canGoBack }) => {
    const handled = onBackPress();
    if (handled) return;

    if (canGoBack) {
      window.history.back();
    } else {
      CapApp.exitApp().catch(() => undefined);
    }
  })
    .then((handle) => {
      if (disposed) {
        handle.remove().catch(() => undefined);
      } else {
        listenerHandle = handle;
      }
    })
    .catch(() => undefined);

  return () => {
    disposed = true;
    listenerHandle?.remove().catch(() => undefined);
  };
}
