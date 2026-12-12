export type ThemeMode = 'light' | 'dark' | 'amoled' | 'system';

export type ShapeDensity = 'compact' | 'standard' | 'expressive';

export interface SeedPreset {
  id: string;
  name: string;
  hex: string;
  accentHex: string;
  launcherImg?: string;
  subtitle: string;
}

export const CHVERSE_SEED_PRESETS: SeedPreset[] = [
  {
    id: 'lime',
    name: 'Lime / Volt',
    hex: '#65A30D',
    accentHex: '#BEF264',
    launcherImg: '/reference/preview/chverse_green_launcher.png',
    subtitle: 'Android 17 Expressive Volt & Electric Lime',
  },
  {
    id: 'emerald',
    name: 'Emerald',
    hex: '#059669',
    accentHex: '#10B981',
    launcherImg: '/reference/preview/chverse_green_launcher.png',
    subtitle: 'Botanical Emerald & Mint Surfaces',
  },
  {
    id: 'violet',
    name: 'Violet',
    hex: '#6D28D9',
    accentHex: '#A78BFA',
    launcherImg: '/reference/preview/chverse_purple_launcher.png',
    subtitle: 'Expressive Royal Violet & Lavender',
  },
  {
    id: 'amber',
    name: 'Amber',
    hex: '#D97706',
    accentHex: '#F59E0B',
    launcherImg: '/reference/preview/chverse_amber_launcher.png',
    subtitle: 'Warm Golden Amber & Bronze',
  },
  {
    id: 'cyan',
    name: 'Cyan',
    hex: '#0284C7',
    accentHex: '#00B8D9',
    launcherImg: '/reference/preview/chverse_cyan_launcher.png',
    subtitle: 'Official CHVerse Cyan & Deep Sky',
  },
  {
    id: 'indigo',
    name: 'CHVerse Indigo',
    hex: '#160F80',
    accentHex: '#6366F1',
    launcherImg: '/reference/preview/chverse_blue_launcher.png',
    subtitle: 'Adaptive launcher icon signature',
  },
];

interface HslColor {
  h: number;
  s: number;
  l: number;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const sanitized = hex.replace('#', '').trim();
  const full =
    sanitized.length === 3
      ? sanitized
          .split('')
          .map((c) => c + c)
          .join('')
      : sanitized;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) {
    return { r: 2, g: 132, b: 199 };
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function rgbToHsl(r: number, g: number, b: number): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }

  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hsl(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, Math.round(s)));
  const lig = Math.max(0, Math.min(100, Math.round(l)));
  return `hsl(${hue} ${sat}% ${lig}%)`;
}

function relativeLuminance(r: number, g: number, b: number): number {
  const transform = (v: number) => {
    const srgb = v / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * transform(r) + 0.7152 * transform(g) + 0.0722 * transform(b);
}

export interface MaterialYouTokens {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  surface: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  onSurface: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
  mascotHood: string;
  mascotTrim: string;
  mascotGlow: string;
}

const PRESET_MASCOT_PALETTES: Record<string, { hood: string; trim: string; glow: string }> = {
  '#65a30d': { hood: '#1A2E05', trim: '#BEF264', glow: '#84CC16' }, // Lime / Volt
  '#059669': { hood: '#022C22', trim: '#34D399', glow: '#10B981' }, // Emerald
  '#6d28d9': { hood: '#2E1065', trim: '#C4B5FD', glow: '#8B5CF6' }, // Violet
  '#d97706': { hood: '#451A03', trim: '#FCD34D', glow: '#F59E0B' }, // Amber
  '#0284c7': { hood: '#091F54', trim: '#00D8FF', glow: '#00B8D9' }, // Cyan
  '#160f80': { hood: '#1E018A', trim: '#7C5CFF', glow: '#6366F1' }, // Indigo
};

function deriveMascotTokens(
  seedHex: string,
  h: number,
  chroma: number,
  isDark: boolean,
): { mascotHood: string; mascotTrim: string; mascotGlow: string } {
  const normalized = seedHex.trim().toLowerCase();
  const preset = PRESET_MASCOT_PALETTES[normalized];
  if (preset) {
    return {
      mascotHood: preset.hood,
      mascotTrim: preset.trim,
      mascotGlow: preset.glow,
    };
  }
  return {
    mascotHood: hsl(h, Math.max(46, Math.min(92, chroma + 14)), isDark ? 20 : 18),
    mascotTrim: hsl(h, Math.max(72, Math.min(98, chroma + 24)), isDark ? 68 : 56),
    mascotGlow: hsl(h, Math.max(68, Math.min(94, chroma + 18)), isDark ? 56 : 52),
  };
}

export function generateMaterialYouTokens(
  seedHex: string,
  isDark: boolean,
  isAmoled = false,
): MaterialYouTokens {
  const { r, g, b } = hexToRgb(seedHex);
  const { h, s } = rgbToHsl(r, g, b);
  const chroma = Math.max(42, Math.min(84, s));
  const neutralSat = Math.min(18, Math.max(6, Math.round(s * 0.16)));
  const secondaryHue = (h + 152) % 360;
  const tertiaryHue = (h + 44) % 360;
  const mascot = deriveMascotTokens(seedHex, h, chroma, isDark);

  if (!isDark) {
    const primaryLightness = h >= 42 && h <= 195 ? 36 : 43;
    const lum = relativeLuminance(r, g, b);
    const useWhiteOnPrimary = lum < 0.58 || primaryLightness <= 45;

    return {
      primary: hsl(h, chroma, primaryLightness),
      onPrimary: useWhiteOnPrimary ? '#ffffff' : '#0f172a',
      primaryContainer: hsl(h, Math.min(88, chroma + 10), 91),
      onPrimaryContainer: hsl(h, Math.min(90, chroma + 8), 16),
      secondary: hsl(secondaryHue, 58, 34),
      onSecondary: '#ffffff',
      secondaryContainer: hsl(secondaryHue, 54, 91),
      onSecondaryContainer: hsl(secondaryHue, 64, 15),
      tertiary: hsl(tertiaryHue, 62, 42),
      tertiaryContainer: hsl(tertiaryHue, 70, 92),
      onTertiaryContainer: hsl(tertiaryHue, 68, 18),
      surface: hsl(h, neutralSat, 97),
      surfaceContainerLowest: '#ffffff',
      surfaceContainerLow: hsl(h, neutralSat + 4, 94),
      surfaceContainer: hsl(h, neutralSat + 4, 91),
      surfaceContainerHigh: hsl(h, neutralSat + 4, 88),
      onSurface: '#0f172a',
      onSurfaceVariant: '#475569',
      outline: hsl(h, neutralSat, 54),
      outlineVariant: 'rgba(15, 23, 42, 0.09)',
      ...mascot,
    };
  }

  return {
    primary: hsl(h, Math.min(88, chroma + 10), 70),
    onPrimary: hsl(h, Math.min(92, chroma + 10), 12),
    primaryContainer: hsl(h, Math.min(72, chroma), isAmoled ? 18 : 24),
    onPrimaryContainer: hsl(h, 88, 92),
    secondary: hsl(secondaryHue, 56, 68),
    onSecondary: hsl(secondaryHue, 72, 13),
    secondaryContainer: hsl(secondaryHue, 48, isAmoled ? 16 : 22),
    onSecondaryContainer: hsl(secondaryHue, 70, 90),
    tertiary: hsl(tertiaryHue, 68, 76),
    tertiaryContainer: hsl(tertiaryHue, 52, isAmoled ? 17 : 24),
    onTertiaryContainer: hsl(tertiaryHue, 78, 92),
    surface: isAmoled ? '#000000' : hsl(h, Math.max(8, neutralSat - 2), 8),
    surfaceContainerLowest: isAmoled ? '#05070b' : hsl(h, Math.max(8, neutralSat - 2), 6),
    surfaceContainerLow: isAmoled ? '#0b0e14' : hsl(h, neutralSat, 11),
    surfaceContainer: isAmoled ? '#111620' : hsl(h, neutralSat + 2, 14),
    surfaceContainerHigh: isAmoled ? '#181e2b' : hsl(h, neutralSat + 3, 18),
    onSurface: '#f1f5f9',
    onSurfaceVariant: '#94a3b8',
    outline: hsl(h, neutralSat, 46),
    outlineVariant: isAmoled ? 'rgba(241, 245, 249, 0.14)' : 'rgba(241, 245, 249, 0.11)',
    ...mascot,
  };
}

export function resolveEffectiveDark(mode: ThemeMode): boolean {
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  return mode === 'dark' || mode === 'amoled' || (mode === 'system' && prefersDark);
}

export function applyMaterialYouTheme(
  seedHex: string,
  mode: ThemeMode,
  shapeDensity: ShapeDensity,
): boolean {
  const isAmoled = mode === 'amoled';
  const isDark = resolveEffectiveDark(mode);

  const root = document.documentElement;
  root.classList.toggle('dark', isDark);
  root.classList.toggle('amoled', isAmoled);

  const tokens = generateMaterialYouTokens(seedHex, isDark, isAmoled);
  root.style.setProperty('--md-sys-color-primary', tokens.primary);
  root.style.setProperty('--md-sys-color-on-primary', tokens.onPrimary);
  root.style.setProperty('--md-sys-color-primary-container', tokens.primaryContainer);
  root.style.setProperty('--md-sys-color-on-primary-container', tokens.onPrimaryContainer);
  root.style.setProperty('--md-sys-color-secondary', tokens.secondary);
  root.style.setProperty('--md-sys-color-on-secondary', tokens.onSecondary);
  root.style.setProperty('--md-sys-color-secondary-container', tokens.secondaryContainer);
  root.style.setProperty('--md-sys-color-on-secondary-container', tokens.onSecondaryContainer);
  root.style.setProperty('--md-sys-color-tertiary', tokens.tertiary);
  root.style.setProperty('--md-sys-color-tertiary-container', tokens.tertiaryContainer);
  root.style.setProperty('--md-sys-color-on-tertiary-container', tokens.onTertiaryContainer);
  root.style.setProperty('--md-sys-color-surface', tokens.surface);
  root.style.setProperty('--md-sys-color-surface-container-lowest', tokens.surfaceContainerLowest);
  root.style.setProperty('--md-sys-color-surface-container-low', tokens.surfaceContainerLow);
  root.style.setProperty('--md-sys-color-surface-container', tokens.surfaceContainer);
  root.style.setProperty('--md-sys-color-surface-container-high', tokens.surfaceContainerHigh);
  root.style.setProperty('--md-sys-color-on-surface', tokens.onSurface);
  root.style.setProperty('--md-sys-color-on-surface-variant', tokens.onSurfaceVariant);
  root.style.setProperty('--md-sys-color-outline', tokens.outline);
  root.style.setProperty('--md-sys-color-outline-variant', tokens.outlineVariant);
  root.style.setProperty('--md-mascot-hood', tokens.mascotHood);
  root.style.setProperty('--md-mascot-trim', tokens.mascotTrim);
  root.style.setProperty('--md-mascot-glow', tokens.mascotGlow);

  const cardRadius =
    shapeDensity === 'compact' ? '16px' : shapeDensity === 'expressive' ? '28px' : '22px';
  const pillRadius =
    shapeDensity === 'compact' ? '12px' : shapeDensity === 'expressive' ? '20px' : '16px';
  root.style.setProperty('--md-shape-card', cardRadius);
  root.style.setProperty('--md-shape-pill', pillRadius);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', tokens.surface);
  }

  return isDark;
}
