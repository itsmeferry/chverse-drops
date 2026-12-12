import React, { useEffect } from 'react';
import { AlertTriangle, ExternalLink, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { validateExternalUrl } from '../data/chverseData';
import { isNativeCapacitor, openExternalUrl } from '../lib/capacitorBridge';

interface PhishingGuardModalProps {
  url: string | null;
  label?: string;
  onClose: () => void;
}

export const PhishingGuardModal: React.FC<PhishingGuardModalProps> = ({ url, label, onClose }) => {
  useEffect(() => {
    if (!url) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [url, onClose]);

  if (!url) return null;

  const check = validateExternalUrl(url);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="phishing-guard-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md border p-6 shadow-xl transition-transform"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                check.valid
                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                  : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
              }`}
            >
              {check.valid ? <ShieldAlert className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
            </div>
            <div>
              <h3 id="phishing-guard-title" className="text-base font-bold">
                External Link Security Check
              </h3>
              <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                {label || 'Untrusted External Destination'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close security check"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--md-sys-color-on-surface-variant)] transition hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className="mt-4 rounded-2xl border p-3.5 text-xs"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-[var(--md-sys-color-on-surface-variant)]">Destination Host</span>
            <span className="font-mono font-semibold">{check.hostname}</span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="font-medium text-[var(--md-sys-color-on-surface-variant)]">Transport</span>
            <span className="inline-flex items-center gap-1 font-medium">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              {check.isHttps ? 'HTTPS Encrypted' : 'Blocked (Non-HTTPS)'}
            </span>
          </div>
          <div className="mt-2 break-all font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
            {url}
          </div>
        </div>

        {check.warningReason && (
          <p className="mt-3 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
            {check.warningReason}
          </p>
        )}

        <p className="mt-2 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
          CHVerse Drops never requests seed phrases, private keys, or automatic transaction signing.
        </p>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border px-4 py-2 text-xs font-semibold transition hover:bg-black/5 dark:hover:bg-white/10"
            style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
          >
            Stay in App
          </button>
          {check.valid && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (isNativeCapacitor()) {
                  e.preventDefault();
                  void openExternalUrl(url);
                }
                onClose();
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition hover:opacity-90"
              style={{
                backgroundColor: 'var(--md-sys-color-primary)',
                color: 'var(--md-sys-color-on-primary)',
              }}
            >
              Open Verified Link
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
