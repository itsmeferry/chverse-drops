import React from 'react';
import { Check } from 'lucide-react';
import { ThemeMode } from '../theme/materialYou';

interface AppearanceVisualPickerProps {
  themeMode: ThemeMode;
  onChangeThemeMode: (mode: ThemeMode) => void;
}

const MiniPhoneFrame: React.FC<{ variant: 'light' | 'dark' | 'amoled' }> = ({ variant }) => {
  const bgOuter =
    variant === 'amoled' ? 'bg-[#000000]' : variant === 'dark' ? 'bg-[#1A1D24]' : 'bg-[#E5E8EF]';
  const bgInner =
    variant === 'amoled' ? 'bg-[#090B10]' : variant === 'dark' ? 'bg-[#262A34]' : 'bg-[#FFFFFF]';
  const barTop =
    variant === 'amoled' ? 'bg-[#1D2432]' : variant === 'dark' ? 'bg-[#0F1117]' : 'bg-[#1E2430]';
  const blockTone =
    variant === 'amoled' ? 'bg-[#151A24]' : variant === 'dark' ? 'bg-[#343946]' : 'bg-[#EBEEF3]';

  return (
    <div className={`flex h-full w-full flex-col px-2 pt-2.5 ${bgOuter}`}>
      <div className={`flex flex-1 flex-col items-center gap-1.5 rounded-t-xl px-2 pt-2 ${bgInner}`}>
        <div className={`h-1 w-6 rounded-full ${barTop}`} />
        <div className={`h-2 w-3/4 rounded-sm ${blockTone}`} />
        <div className={`w-full flex-1 rounded-t-md ${blockTone}`} />
      </div>
    </div>
  );
};

export const AppearanceVisualPicker: React.FC<AppearanceVisualPickerProps> = ({
  themeMode,
  onChangeThemeMode,
}) => {
  const options: Array<{ id: ThemeMode; label: string }> = [
    { id: 'system', label: 'System' },
    { id: 'light', label: 'Light' },
    { id: 'dark', label: 'Dark' },
    { id: 'amoled', label: 'AMOLED' },
  ];

  return (
    <div
      className="grid grid-cols-2 gap-3 rounded-2xl border p-3.5 sm:grid-cols-4"
      style={{
        backgroundColor: 'var(--md-sys-color-surface-container-low)',
        borderColor: 'var(--md-sys-color-outline-variant)',
      }}
      role="radiogroup"
      aria-label="Appearance theme mode"
    >
      {options.map((opt) => {
        const selected = themeMode === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChangeThemeMode(opt.id)}
            className="group flex flex-col items-center text-center focus-visible:outline-none"
          >
            <div
              className={`relative aspect-[1/0.92] w-full overflow-hidden rounded-2xl transition-all ${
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
              ) : opt.id === 'dark' ? (
                <MiniPhoneFrame variant="dark" />
              ) : (
                <MiniPhoneFrame variant="amoled" />
              )}

              {selected && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-2 left-2 flex h-5 w-5 items-center justify-center rounded-full shadow-sm"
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
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};
