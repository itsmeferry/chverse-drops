import { useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { isNativeCapacitor } from './capacitorBridge';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let swRegistered = false;
let triggerManualSwCheck: (() => Promise<void>) | null = null;

/**
 * Registers Service Worker autoUpdate only on Web / AI Studio Preview origins.
 * Skipped inside Capacitor Android WebView so native Release APK OTA never collides with browser SW caches.
 */
export function initWebPwaAutoUpdate(onNeedRefreshOrUpdated?: () => void): void {
  if (swRegistered || typeof window === 'undefined' || isNativeCapacitor()) return;
  if (!('serviceWorker' in navigator)) return;

  swRegistered = true;
  try {
    const updateSW = registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        if (!registration) return;
        triggerManualSwCheck = async () => {
          try {
            await registration.update();
          } catch {
            // Ignore offline SW update poll
          }
        };
        window.setInterval(() => {
          void triggerManualSwCheck?.();
        }, 15 * 60 * 1000);
      },
      onNeedRefresh() {
        void updateSW(true);
        onNeedRefreshOrUpdated?.();
      },
    });
  } catch {
    // Graceful no-op in restricted iframe contexts
  }
}

export async function checkWebPwaUpdateNow(): Promise<void> {
  if (triggerManualSwCheck) {
    await triggerManualSwCheck();
  }
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(display-mode: standalone)')?.matches === true ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  });

  useEffect(() => {
    if (isNativeCapacitor()) return;

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const promptInstall = async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    canInstall: !isNativeCapacitor() && Boolean(deferredPrompt) && !isInstalled,
    isInstalled,
    promptInstall,
  };
}
