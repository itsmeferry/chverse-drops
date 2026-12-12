import { useEffect, useState } from 'react';

export type DeviceClass = 'compact' | 'mobile' | 'tablet' | 'desktop';

export interface DeviceProfile {
  deviceClass: DeviceClass;
  viewportWidth: number;
  viewportHeight: number;
  isCompact: boolean;
  isTabletOrLarger: boolean;
  isDesktop: boolean;
  isLandscape: boolean;
  isTouchPrimary: boolean;
  isKeyboardOpen: boolean;
  prefersReducedMotion: boolean;
}

function readDeviceProfile(): DeviceProfile {
  if (typeof window === 'undefined') {
    return {
      deviceClass: 'mobile',
      viewportWidth: 390,
      viewportHeight: 844,
      isCompact: false,
      isTabletOrLarger: false,
      isDesktop: false,
      isLandscape: false,
      isTouchPrimary: true,
      isKeyboardOpen: false,
      prefersReducedMotion: false,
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

  return {
    deviceClass,
    viewportWidth: width,
    viewportHeight: Math.round(vvHeight),
    isCompact: deviceClass === 'compact',
    isTabletOrLarger: deviceClass === 'tablet' || deviceClass === 'desktop',
    isDesktop: deviceClass === 'desktop',
    isLandscape: width > vvHeight,
    isTouchPrimary,
    isKeyboardOpen,
    prefersReducedMotion,
  };
}

/**
 * Reactive viewport, orientation, soft-keyboard, pointer & reduced-motion detector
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
            prev.viewportWidth === next.viewportWidth &&
            prev.viewportHeight === next.viewportHeight &&
            prev.isLandscape === next.isLandscape &&
            prev.isTouchPrimary === next.isTouchPrimary &&
            prev.isKeyboardOpen === next.isKeyboardOpen &&
            prev.prefersReducedMotion === next.prefersReducedMotion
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
