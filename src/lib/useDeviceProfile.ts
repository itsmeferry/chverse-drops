import { useEffect, useState } from 'react';
import { isNativeCapacitor } from './capacitorBridge';

export type DeviceClass = 'compact' | 'mobile' | 'tablet' | 'desktop';
export type DensityMode = 'compact' | 'comfortable' | 'spacious';
export type RuntimePlatform = 'android-apk' | 'mobile-web' | 'desktop-web';

export interface DeviceProfile {
  deviceClass: DeviceClass;
  platform: RuntimePlatform;
  densityMode: DensityMode;
  viewportWidth: number;
  viewportHeight: number;
  isCompact: boolean;
  isFoldableExpanded: boolean;
  isTabletOrLarger: boolean;
  isDesktop: boolean;
  isLandscape: boolean;
  isTouchPrimary: boolean;
  isKeyboardOpen: boolean;
  prefersReducedMotion: boolean;
  gridColumns: 1 | 2 | 3;
}

function readDeviceProfile(): DeviceProfile {
  if (typeof window === 'undefined') {
    return {
      deviceClass: 'mobile',
      platform: 'mobile-web',
      densityMode: 'comfortable',
      viewportWidth: 390,
      viewportHeight: 844,
      isCompact: false,
      isFoldableExpanded: false,
      isTabletOrLarger: false,
      isDesktop: false,
      isLandscape: false,
      isTouchPrimary: true,
      isKeyboardOpen: false,
      prefersReducedMotion: false,
      gridColumns: 1,
    };
  }

  const width = window.innerWidth;
  const vvHeight = window.visualViewport?.height ?? window.innerHeight;
  const layoutHeight = window.innerHeight;
  const deviceClass: DeviceClass =
    width < 360 ? 'compact' : width < 768 ? 'mobile' : width < 1024 ? 'tablet' : 'desktop';

  const isTouchPrimary = window.matchMedia?.('(pointer: coarse)')?.matches ?? width < 1024;
  const prefersReducedMotion =
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
  const isKeyboardOpen =
    isTouchPrimary && layoutHeight > 460 && vvHeight < layoutHeight * 0.76;
  const isLandscape = width > vvHeight;
  const isFoldableExpanded = width >= 600 && width < 960;
  const isTabletOrLarger = deviceClass === 'tablet' || deviceClass === 'desktop';
  const gridColumns: 1 | 2 | 3 =
    width >= 1080 ? 3 : width >= 600 || (isLandscape && width >= 540) ? 2 : 1;
  const densityMode: DensityMode =
    width < 360 || vvHeight < 680 ? 'compact' : width >= 960 ? 'spacious' : 'comfortable';
  const platform: RuntimePlatform = isNativeCapacitor()
    ? 'android-apk'
    : isTouchPrimary && width < 1024
      ? 'mobile-web'
      : 'desktop-web';

  return {
    deviceClass,
    platform,
    densityMode,
    viewportWidth: width,
    viewportHeight: Math.round(vvHeight),
    isCompact: deviceClass === 'compact',
    isFoldableExpanded,
    isTabletOrLarger,
    isDesktop: deviceClass === 'desktop',
    isLandscape,
    isTouchPrimary,
    isKeyboardOpen,
    prefersReducedMotion,
    gridColumns,
  };
}

/**
 * Reactive viewport, orientation, foldable, soft-keyboard, pointer & reduced-motion detector
 * so components dynamically adapt across compact phones, foldables, tablets, and desktops.
 */
export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(readDeviceProfile);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        setProfile((prev) => {
          const next = readDeviceProfile();
          if (
            prev.deviceClass === next.deviceClass &&
            prev.platform === next.platform &&
            prev.densityMode === next.densityMode &&
            prev.viewportWidth === next.viewportWidth &&
            prev.viewportHeight === next.viewportHeight &&
            prev.isLandscape === next.isLandscape &&
            prev.isFoldableExpanded === next.isFoldableExpanded &&
            prev.isTouchPrimary === next.isTouchPrimary &&
            prev.isKeyboardOpen === next.isKeyboardOpen &&
            prev.prefersReducedMotion === next.prefersReducedMotion &&
            prev.gridColumns === next.gridColumns
          ) {
            return prev;
          }
          return next;
        });
      });
    };

    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('orientationchange', update, { passive: true });
    window.visualViewport?.addEventListener('resize', update);

    const motionMq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const pointerMq = window.matchMedia?.('(pointer: coarse)');
    motionMq?.addEventListener?.('change', update);
    pointerMq?.addEventListener?.('change', update);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      window.visualViewport?.removeEventListener('resize', update);
      motionMq?.removeEventListener?.('change', update);
      pointerMq?.removeEventListener?.('change', update);
    };
  }, []);

  return profile;
}
