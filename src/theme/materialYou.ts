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

export interface NativeDynamicPalette {
  supported: boolean;
  seedHex: string;
  accentPrimaryHex: string;
  accentSecondaryHex: string;
  containerLightHex?: string;
  containerDarkHex?: string;
  sourceLabel?: string;
}

/**
 * 11 curated Material You Expressive presets for CHVerse Drops.
 * Top 7 match the canonical CHVerse Seed Palette grid; 4 extended accents complete all 11 variants.
 */
export const CHVERSE_SEED_PRESETS: SeedPreset[] = [
  {
    id: 'aqua_mint',
    name: 'Aqua Mint',
    hex: '#0284C7',
    accentHex: '#00D8FF',
    launcherImg: '/chverse_launcher_master.png',
    subtitle: 'Official CHVerse Aqua Mint & Deep Cyan',
  },
  {
    id: 'indigo_cyan',
    name: 'Indigo Cyan',
    hex: '#160F80',
    accentHex: '#6366F1',
    launcherImg: '/chverse_launcher_master.png',
    subtitle: 'Adaptive launcher icon signature',
  },
  {
    id: 'deep_blue',
    name: 'Deep Blue',
    hex: '#082670',
    accentHex: '#3B82F6',
    subtitle: 'Cobalt Night & Crisp Electric Blue',
  },
  {
    id: 'royal_violet',
    name: 'Royal Violet',
    hex: '#2A0C70',
    accentHex: '#A78BFA',
    subtitle: 'Expressive Royal Violet & Lavender',
  },
  {
    id: 'emerald_teal',
    name: 'Emerald Teal',
    hex: '#054241',
    accentHex: '#10B981',
    subtitle: 'Deep Mineral Teal & Botanical Mint',
  },
  {
    id: 'berry_rose',
    name: 'Berry Rose',
    hex: '#4C124B',
    accentHex: '#EC4899',
    subtitle: 'Velvet Plum & Neon Berry',
  },
  {
    id: 'warm_amber',
    name: 'Warm Amber',
    hex: '#4E2B0A',
    accentHex: '#F59E0B',
    subtitle: 'Warm Bronze & Golden Amber',
  },
  {
    id: 'volt_lime',
    name: 'Volt Lime',
    hex: '#65A30D',
    accentHex: '#BEF264',
    subtitle: 'Android 17 Expressive Volt & Lime',
  },
  {
    id: 'crimson_ruby',
    name: 'Crimson Ruby',
    hex: '#991B1B',
    accentHex: '#FB7185',
    subtitle: 'High-Contrast Coral & Ruby Red',
  },
  {
    id: 'steel_ocean',
    name: 'Steel Ocean',
    hex: '#0F4C81',
    accentHex: '#38BDF8',
    subtitle: 'Nordic Slate & Deep Ocean Mist',
  },
  {
    id: 'obsidian_gold',
    name: 'Obsidian Gold',
    hex: '#92400E',
    accentHex: '#FBBF24',
    subtitle: 'Burnished Gold & Sovereign Ink',
  },
];

const LEGACY_SEED_ID_MAP: Record<string, string> = {
  cyan: 'aqua_mint',
  indigo: 'indigo_cyan',
  lime: 'volt_lime',
  emerald: 'emerald_teal',
  violet: 'royal_violet',
  amber: 'warm_amber',
};

export function normalizeSeedPreset(seedId: string, fallbackHex?: string): SeedPreset {
  const mappedId = LEGACY_SEED_ID_MAP[seedId] ?? seedId;
  const found =
    CHVERSE_SEED_PRESETS.find((p) => p.id === mappedId) ??
    CHVERSE_SEED_PRESETS.find(
      (p) => fallbackHex && p.hex.toLowerCase() === fallbackHex.trim().toLowerCase(),
    );
  return found ?? CHVERSE_SEED_PRESETS[0];
}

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
  '#0284c7': { hood: '#091F54', trim: '#00D8FF', glow: '#00B8D9' },
  '#160f80': { hood: '#1E018A', trim: '#7C5CFF', glow: '#6366F1' },
  '#082670': { hood: '#061A4D', trim: '#60A5FA', glow: '#3B82F6' },
  '#2a0c70': { hood: '#22095E', trim: '#C4B5FD', glow: '#8B5CF6' },
  '#054241': { hood: '#032B2B', trim: '#2DD4BF', glow: '#14B8A6' },
  '#4c124b': { hood: '#3A0B39', trim: '#F472B6', glow: '#EC4899' },
  '#4e2b0a': { hood: '#3B1E06', trim: '#FCD34D', glow: '#F59E0B' },
  '#65a30d': { hood: '#1A2E05', trim: '#BEF264', glow: '#84CC16' },
  '#991b1b': { hood: '#450A0A', trim: '#FDA4AF', glow: '#F43F5E' },
  '#0f4c81': { hood: '#082A49', trim: '#7DD3FC', glow: '#38BDF8' },
  '#92400e': { hood: '#451A03', trim: '#FDE68A', glow: '#FBBF24' },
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
  dynamicPalette?: NativeDynamicPalette | null,
): MaterialYouTokens {
  const effectiveSeed =
    dynamicPalette?.supported && dynamicPalette.seedHex ? dynamicPalette.seedHex : seedHex;
  const { r, g, b } = hexToRgb(effectiveSeed);
  const { h, s } = rgbToHsl(r, g, b);
  const chroma = Math.max(44, Math.min(84, s));
  const neutralSat = Math.min(18, Math.max(6, Math.round(s * 0.16)));

  const secRgb = dynamicPalette?.accentSecondaryHex
    ? hexToRgb(dynamicPalette.accentSecondaryHex)
    : null;
  const secondaryHue = secRgb ? rgbToHsl(secRgb.r, secRgb.g, secRgb.b).h : (h + 152) % 360;
  const tertiaryHue = (h + 44) % 360;
  const mascot = deriveMascotTokens(effectiveSeed, h, chroma, isDark);

  if (!isDark) {
    const primaryLightness = h >= 42 && h <= 195 ? 36 : 42;
    const lum = relativeLuminance(r, g, b);
    const useWhiteOnPrimary = lum < 0.58 || primaryLightness <= 45;

    return {
      primary:
        dynamicPalette?.supported && dynamicPalette.accentPrimaryHex
          ? dynamicPalette.accentPrimaryHex
          : hsl(h, chroma, primaryLightness),
      onPrimary: useWhiteOnPrimary ? '#ffffff' : '#0f172a',
      primaryContainer:
        dynamicPalette?.supported && dynamicPalette.containerLightHex
          ? dynamicPalette.containerLightHex
          : hsl(h, Math.min(88, chroma + 10), 91),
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
    primary:
      dynamicPalette?.supported && dynamicPalette.accentPrimaryHex && !isAmoled
        ? dynamicPalette.accentPrimaryHex
        : hsl(h, Math.min(86, chroma + 12), 70),
    onPrimary: hsl(h, Math.min(92, chroma + 10), 12),
    primaryContainer:
      dynamicPalette?.supported && dynamicPalette.containerDarkHex && !isAmoled
        ? dynamicPalette.containerDarkHex
        : hsl(h, Math.min(72, chroma), isAmoled ? 18 : 24),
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
  dynamicPalette?: NativeDynamicPalette | null,
): boolean {
  const isAmoled = mode === 'amoled';
  const isDark = resolveEffectiveDark(mode);

  const root = document.documentElement;
  root.classList.toggle('dark', isDark);
  root.classList.toggle('amoled', isAmoled);

  const tokens = generateMaterialYouTokens(seedHex, isDark, isAmoled, dynamicPalette);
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
    shapeDensity === 'compact' ? '16px' : shapeDensity === 'expressive' ? '26px' : '22px';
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
