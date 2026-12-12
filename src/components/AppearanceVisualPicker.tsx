import React from 'react';
import { Check, MoonStar } from 'lucide-react';
import { ThemeMode } from '../theme/materialYou';

interface AppearanceVisualPickerProps {
  themeMode: ThemeMode;
  onChangeThemeMode: (mode: ThemeMode) => void;
}

const MiniPhoneFrame: React.FC<{ variant: 'light' | 'dark' | 'amoled' }> = ({ variant }) => {
  const bgOuter =
    variant === 'amoled' ? 'bg-[#000000]' : variant === 'dark' ? 'bg-[#1B1F27]' : 'bg-[#EAEDF4]';
  const bgInner =
    variant === 'amoled' ? 'bg-[#090C12]' : variant === 'dark' ? 'bg-[#282D38]' : 'bg-[#FFFFFF]';
  const barTop =
    variant === 'amoled' ? 'bg-[#1D2432]' : variant === 'dark' ? 'bg-[#10131A]' : 'bg-[#1E2430]';
  const blockTone =
    variant === 'amoled' ? 'bg-[#141923]' : variant === 'dark' ? 'bg-[#363C4A]' : 'bg-[#ECEFF5]';

  return (
    <div className={`flex h-full w-full flex-col px-2 pt-2.5 ${bgOuter}`}>
      <div className={`flex flex-1 flex-col items-center gap-1.5 rounded-t-xl px-2 pt-2 ${bgInner}`}>
        <div className={`h-1 w-6 rounded-full ${barTop}`} />
        <div className={`h-2.5 w-3/4 rounded-md ${blockTone}`} />
        <div className={`w-full flex-1 rounded-t-lg ${blockTone}`} />
      </div>
    </div>
  );
};

export const AppearanceVisualPicker: React.FC<AppearanceVisualPickerProps> = ({
  themeMode,
  onChangeThemeMode,
}) => {
  const primaryCards: Array<{ id: 'system' | 'light' | 'dark'; label: string }> = [
    { id: 'system', label: 'System' },
    { id: 'light', label: 'Light' },
    { id: 'dark', label: 'Dark' },
  ];

  const isDarkOrAmoled = themeMode === 'dark' || themeMode === 'amoled';

  return (
    <div className="space-y-3">
      {/* 3-Phone Visual Strip matching Screenshot 1 */}
      <div
        className="grid grid-cols-3 gap-2.5 rounded-[20px] border p-3 sm:gap-3.5 sm:p-3.5"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-low)',
          borderColor: 'var(--md-sys-color-outline-variant)',
        }}
        role="radiogroup"
        aria-label="Appearance theme mode"
      >
        {primaryCards.map((opt) => {
          const selected =
            opt.id === 'dark' ? isDarkOrAmoled : themeMode === opt.id;

          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => {
                if (opt.id === 'dark' && themeMode === 'amoled') {
                  onChangeThemeMode('amoled');
                } else {
                  onChangeThemeMode(opt.id);
                }
              }}
              className="group flex flex-col items-center text-center focus-visible:outline-none"
            >
              <div
                className={`relative aspect-[1/0.96] w-full overflow-hidden rounded-[18px] transition-transform duration-150 active:scale-[0.97] ${
                  selected
                    ? 'ring-[2.5px] ring-[var(--md-sys-color-primary)] ring-offset-2 ring-offset-[var(--md-sys-color-surface-container-low)]'
                    : 'border border-black/10 hover:border-black/25 dark:border-white/10 dark:hover:border-white/25'
                }`}
              >
                {opt.id === 'system' ? (
                  <div className="grid h-full w-full grid-cols-2">
                    <div className="h-full overflow-hidden">
                      <MiniPhoneFrame variant="light" />
                    </div>
                    <div className="h-full overflow-hidden">
                      <MiniPhoneFrame variant="dark" />
                    </div>
                  </div>
                ) : opt.id === 'light' ? (
                  <MiniPhoneFrame variant="light" />
                ) : (
                  <MiniPhoneFrame variant={themeMode === 'amoled' ? 'amoled' : 'dark'} />
                )}

                {selected && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-2 left-2 flex h-5 w-5 items-center justify-center rounded-full shadow-xs"
                    style={{
                      backgroundColor: 'var(--md-sys-color-primary)',
                      color: 'var(--md-sys-color-on-primary)',
                    }}
                  >
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                )}
              </div>

              <span
                className={`mt-2 text-xs ${
                  selected
                    ? 'font-bold text-[var(--md-sys-color-on-surface)]'
                    : 'font-medium text-[var(--md-sys-color-on-surface-variant)]'
                }`}
              >
                {opt.id === 'dark' && themeMode === 'amoled' ? 'Dark · OLED' : opt.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* AMOLED Pure Black Quick Switch */}
      <div
        className="flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-low)',
          borderColor: 'var(--md-sys-color-outline-variant)',
        }}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: 'var(--md-sys-color-primary-container)',
              color: 'var(--md-sys-color-on-primary-container)',
            }}
          >
            <MoonStar className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-bold">AMOLED Pure Black (#000)</div>
            <p className="truncate text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
              Kontras OLED maksimal &amp; hemat baterai layar
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={themeMode === 'amoled'}
          aria-label="Toggle AMOLED Pure Black"
          onClick={() => onChangeThemeMode(themeMode === 'amoled' ? 'dark' : 'amoled')}
          className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-200 focus-visible:outline-none"
          style={{
            backgroundColor:
              themeMode === 'amoled'
                ? 'var(--md-sys-color-primary)'
                : 'var(--md-sys-color-surface-container-high)',
          }}
        >
          <span
            aria-hidden="true"
            className="h-5 w-5 rounded-full shadow-xs transition-transform duration-200 will-change-transform"
            style={{
              backgroundColor:
                themeMode === 'amoled'
                  ? 'var(--md-sys-color-on-primary)'
                  : 'var(--md-sys-color-outline)',
              transform: themeMode === 'amoled' ? 'translate3d(20px, 0, 0)' : 'translate3d(0, 0, 0)',
            }}
          />
        </button>
      </div>
    </div>
  );
};
