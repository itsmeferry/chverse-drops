import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Database,
  Link2,
  Lock,
  Plus,
  RefreshCw,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import {
  AirdropDrop,
  CustomSourceRecord,
  CustomSourceType,
} from '../data/chverseData';
import { ApiConnectivityError, apiRequestJson } from '../lib/apiConfig';
import {
  localAdminAddSource,
  localAdminClaimOrLogin,
  localAdminDeleteSource,
  localAdminGetDropsAndSources,
  localAdminSetReferral,
  localAdminToggleSource,
  localGetDevAuthStatus,
  localRunDiscoveryWorker,
} from '../lib/localFallbackApi';

interface DevConsoleModalProps {
  open: boolean;
  onClose: () => void;
  onDataMutated: () => Promise<void>;
  initialAdminToken?: string | null;
  onAdminTokenChange?: (token: string | null) => void;
}

export const DevConsoleModal: React.FC<DevConsoleModalProps> = ({
  open,
  onClose,
  onDataMutated,
  initialAdminToken = null,
  onAdminTokenChange,
}) => {
  const [adminToken, setAdminToken] = useState<string | null>(initialAdminToken);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [usingEnvPin, setUsingEnvPin] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<'referrals' | 'sources'>('referrals');
  const [drops, setDrops] = useState<AirdropDrop[]>([]);
  const [sources, setSources] = useState<CustomSourceRecord[]>([]);
  const [refDrafts, setRefDrafts] = useState<Record<string, string>>({});
  const [savedDropId, setSavedDropId] = useState<string | null>(null);

  const [newSourceLabel, setNewSourceLabel] = useState('');
  const [newSourceUrl, setNewSourceUrl] = useState('');
  const [newSourceType, setNewSourceType] = useState<CustomSourceType>('web');
  const [consoleMsg, setConsoleMsg] = useState<string | null>(null);
  const [runningWorker, setRunningWorker] = useState(false);

  useEffect(() => {
    setAdminToken(initialAdminToken);
  }, [initialAdminToken]);

  const loadAdminData = async (token: string) => {
    if (token.startsWith('local-')) {
      const localData = localAdminGetDropsAndSources();
      setDrops(localData.drops);
      const drafts: Record<string, string> = {};
      for (const item of localData.drops) {
        drafts[item.id] = item.devReferralUrl ?? '';
      }
      setRefDrafts(drafts);
      setSources(localData.sources);
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [dd, sd] = await Promise.all([
        apiRequestJson<{ drops: AirdropDrop[] }>('/api/admin/drops', { headers }),
        apiRequestJson<{ sources: CustomSourceRecord[] }>('/api/admin/sources', { headers }),
      ]);
      setDrops(dd.drops ?? []);
      const drafts: Record<string, string> = {};
      for (const item of dd.drops ?? []) {
        drafts[item.id] = item.devReferralUrl ?? '';
      }
      setRefDrafts(drafts);
      setSources(sd.sources ?? []);
    } catch (err) {
      if (err instanceof ApiConnectivityError) {
        const localData = localAdminGetDropsAndSources();
        setDrops(localData.drops);
        const drafts: Record<string, string> = {};
        for (const item of localData.drops) {
          drafts[item.id] = item.devReferralUrl ?? '';
        }
        setRefDrafts(drafts);
        setSources(localData.sources);
      } else {
        setAdminToken(null);
        onAdminTokenChange?.(null);
      }
    }
  };

  useEffect(() => {
    if (!open) return;
    setAuthError(null);
    setConsoleMsg(null);
    if (adminToken) {
      void loadAdminData(adminToken);
      return;
    }
    apiRequestJson<{ needsSetup?: boolean; usingEnvPin?: boolean }>('/api/admin/auth/status')
      .then((d) => {
        setNeedsSetup(Boolean(d.needsSetup));
        setUsingEnvPin(Boolean(d.usingEnvPin));
      })
      .catch(() => {
        const st = localGetDevAuthStatus();
        setNeedsSetup(st.needsSetup);
        setUsingEnvPin(false);
      });
  }, [adminToken, open]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    const endpoint = needsSetup ? '/api/admin/auth/claim' : '/api/admin/auth/login';
    try {
      const data = await apiRequestJson<{ adminToken?: string }>(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinInput.trim() }),
      });
      if (!data.adminToken) {
        throw new ApiConnectivityError('Token admin kosong.');
      }
      setAdminToken(data.adminToken);
      onAdminTokenChange?.(data.adminToken);
      setNeedsSetup(false);
      setPinInput('');
      await loadAdminData(data.adminToken);
    } catch (err) {
      if (err instanceof ApiConnectivityError) {
        try {
          const localRes = await localAdminClaimOrLogin(pinInput.trim(), needsSetup);
          setAdminToken(localRes.adminToken);
          onAdminTokenChange?.(localRes.adminToken);
          setNeedsSetup(false);
          setPinInput('');
          await loadAdminData(localRes.adminToken);
          return;
        } catch (localErr) {
          setAuthError(
            localErr instanceof Error ? localErr.message : 'Otentikasi developer lokal gagal.',
          );
          return;
        }
      }
      setAuthError(err instanceof Error ? err.message : 'Otentikasi developer gagal.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveReferral = async (dropId: string) => {
    if (!adminToken) return;
    setConsoleMsg(null);
    const nextUrl = (refDrafts[dropId] ?? '').trim();

    if (adminToken.startsWith('local-')) {
      try {
        localAdminSetReferral(dropId, nextUrl);
        setSavedDropId(dropId);
        setTimeout(() => setSavedDropId(null), 1800);
        await loadAdminData(adminToken);
        await onDataMutated();
      } catch (err) {
        setConsoleMsg(err instanceof Error ? err.message : 'Gagal menyimpan referral URL.');
      }
      return;
    }

    try {
      await apiRequestJson(`/api/admin/drops/${dropId}/referral`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ devReferralUrl: nextUrl }),
      });
      setSavedDropId(dropId);
      setTimeout(() => setSavedDropId(null), 1800);
      await loadAdminData(adminToken);
      await onDataMutated();
    } catch (err) {
      if (err instanceof ApiConnectivityError) {
        localAdminSetReferral(dropId, nextUrl);
        setSavedDropId(dropId);
        setTimeout(() => setSavedDropId(null), 1800);
        await loadAdminData(adminToken);
        await onDataMutated();
        return;
      }
      setConsoleMsg(err instanceof Error ? err.message : 'Gagal menyimpan referral URL.');
    }
  };

  const handleAddSource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !newSourceLabel.trim() || !newSourceUrl.trim()) return;
    setConsoleMsg(null);

    if (adminToken.startsWith('local-')) {
      try {
        localAdminAddSource(newSourceLabel, newSourceUrl, newSourceType);
        setNewSourceLabel('');
        setNewSourceUrl('');
        await loadAdminData(adminToken);
      } catch (err) {
        setConsoleMsg(err instanceof Error ? err.message : 'Gagal menambah custom source.');
      }
      return;
    }

    try {
      await apiRequestJson('/api/admin/sources', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          label: newSourceLabel.trim(),
          url: newSourceUrl.trim(),
          sourceType: newSourceType,
        }),
      });
      setNewSourceLabel('');
      setNewSourceUrl('');
      await loadAdminData(adminToken);
    } catch (err) {
      if (err instanceof ApiConnectivityError) {
        try {
          localAdminAddSource(newSourceLabel, newSourceUrl, newSourceType);
          setNewSourceLabel('');
          setNewSourceUrl('');
          await loadAdminData(adminToken);
          return;
        } catch (localErr) {
          setConsoleMsg(localErr instanceof Error ? localErr.message : 'Gagal menambah custom source.');
          return;
        }
      }
      setConsoleMsg(err instanceof Error ? err.message : 'Gagal menambah custom source.');
    }
  };

  const handleToggleSource = async (src: CustomSourceRecord) => {
    if (!adminToken) return;
    if (adminToken.startsWith('local-')) {
      localAdminToggleSource(src.id);
      await loadAdminData(adminToken);
      return;
    }
    try {
      await apiRequestJson(`/api/admin/sources/${src.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ isActive: !src.isActive }),
      });
    } catch (err) {
      if (err instanceof ApiConnectivityError) {
        localAdminToggleSource(src.id);
      }
    }
    await loadAdminData(adminToken);
  };

  const handleDeleteSource = async (id: string) => {
    if (!adminToken) return;
    if (adminToken.startsWith('local-')) {
      localAdminDeleteSource(id);
      await loadAdminData(adminToken);
      return;
    }
    try {
      await apiRequestJson(`/api/admin/sources/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
    } catch (err) {
      if (err instanceof ApiConnectivityError) {
        localAdminDeleteSource(id);
      }
    }
    await loadAdminData(adminToken);
  };

  const handleRunWorkerNow = async () => {
    if (!adminToken) return;
    setRunningWorker(true);
    setConsoleMsg(null);
    try {
      if (adminToken.startsWith('local-')) {
        localRunDiscoveryWorker();
      } else {
        await apiRequestJson('/api/chvai/worker/run', { method: 'POST' }).catch(() => {
          localRunDiscoveryWorker();
        });
      }
      setConsoleMsg('CHV-Scout worker selesai memindai custom sources & memperbarui feed Drops.');
      await loadAdminData(adminToken);
      await onDataMutated();
    } finally {
      setRunningWorker(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Developer Console"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border p-5 shadow-2xl sm:p-6"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '28px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: 'var(--md-sys-color-primary-container)',
                color: 'var(--md-sys-color-on-primary-container)',
              }}
            >
              <Terminal className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold">CHVerse Developer Console</h2>
              <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                Kelola Dev Referral Override & Custom Sources tanpa rilis ulang APK.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Developer Console"
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!adminToken ? (
          <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
            <div
              className="rounded-2xl border p-4 text-xs"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-low)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              {needsSetup ? (
                <span>
                  <strong>First-Run Developer PIN Setup:</strong> Buat PIN developer (6–12 digit angka) untuk melindungi kontrol referral & custom sources. Disimpan sebagai hash `scrypt` di server.
                </span>
              ) : (
                <span>
                  Masukkan PIN Developer ({usingEnvPin ? 'mengikuti ADMIN_SECRET_PIN environment' : 'tersimpan terenkripsi di server'}) untuk membuka kontrol admin.
                </span>
              )}
            </div>

            {authError && (
              <div className="flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold">
                {needsSetup ? 'Buat PIN Developer Baru (6–12 digit)' : 'PIN Developer'}
              </label>
              <input
                type="password"
                inputMode={needsSetup ? 'numeric' : 'text'}
                maxLength={64}
                value={pinInput}
                onChange={(e) =>
                  setPinInput(
                    needsSetup
                      ? e.target.value.replace(/\D/g, '').slice(0, 12)
                      : e.target.value.slice(0, 64),
                  )
                }
                placeholder={needsSetup ? 'Minimal 6 digit angka' : 'Masukkan PIN / ADMIN_SECRET_PIN...'}
                className="mt-1.5 min-h-[46px] w-full rounded-2xl border px-4 font-mono text-sm tracking-[0.2em]"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-low)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={authLoading || (needsSetup ? pinInput.length < 6 : pinInput.trim().length < 1)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-xs font-semibold text-white disabled:opacity-50"
              style={{ background: 'linear-gradient(90deg, #00B8D9 0%, #2563EB 100%)' }}
            >
              <Lock className="h-4 w-4" />
              <span>
                {authLoading
                  ? 'Memverifikasi...'
                  : needsSetup
                    ? 'Klaim & Simpan PIN Developer'
                    : 'Buka Dev Console'}
              </span>
            </button>
          </form>
        ) : (
          <div className="mt-5 space-y-4">
            {/* Admin Tab Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTab('referrals')}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-4 text-xs font-semibold"
                  style={{
                    backgroundColor:
                      tab === 'referrals'
                        ? 'var(--md-sys-color-primary)'
                        : 'var(--md-sys-color-surface-container-low)',
                    borderColor:
                      tab === 'referrals'
                        ? 'var(--md-sys-color-primary)'
                        : 'var(--md-sys-color-outline-variant)',
                    color:
                      tab === 'referrals'
                        ? 'var(--md-sys-color-on-primary)'
                        : 'var(--md-sys-color-on-surface-variant)',
                  }}
                >
                  <Link2 className="h-3.5 w-3.5" />
                  <span>Referral Override</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('sources')}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-4 text-xs font-semibold"
                  style={{
                    backgroundColor:
                      tab === 'sources'
                        ? 'var(--md-sys-color-primary)'
                        : 'var(--md-sys-color-surface-container-low)',
                    borderColor:
                      tab === 'sources'
                        ? 'var(--md-sys-color-primary)'
                        : 'var(--md-sys-color-outline-variant)',
                    color:
                      tab === 'sources'
                        ? 'var(--md-sys-color-on-primary)'
                        : 'var(--md-sys-color-on-surface-variant)',
                  }}
                >
                  <Database className="h-3.5 w-3.5" />
                  <span>Custom Sources ({sources.length})</span>
                </button>
              </div>

              <button
                type="button"
                disabled={runningWorker}
                onClick={() => void handleRunWorkerNow()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold"
                style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${runningWorker ? 'animate-spin' : ''}`} />
                <span>Sync CHV-Scout Now</span>
              </button>
            </div>

            {consoleMsg && (
              <div
                className="rounded-2xl border px-3.5 py-2.5 text-xs"
                style={{
                  backgroundColor: 'var(--md-sys-color-primary-container)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                  color: 'var(--md-sys-color-on-primary-container)',
                }}
              >
                {consoleMsg}
              </div>
            )}

            {tab === 'referrals' && (
              <div className="space-y-3">
                {drops.map((drop) => (
                  <div
                    key={drop.id}
                    className="rounded-2xl border p-3.5 text-xs"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-low)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-bold">{drop.name}</span> ·{' '}
                        <span className="text-[var(--md-sys-color-on-surface-variant)]">
                          {drop.screeningStatus} ({drop.opportunityScore}/100)
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-[var(--md-sys-color-on-surface-variant)]">
                        {drop.websiteUrl}
                      </span>
                    </div>

                    <div className="mt-2.5 flex gap-2">
                      <input
                        type="url"
                        value={refDrafts[drop.id] ?? ''}
                        onChange={(e) =>
                          setRefDrafts((prev) => ({ ...prev, [drop.id]: e.target.value }))
                        }
                        placeholder="https://... (kosongkan untuk fallback ke link resmi)"
                        className="min-h-[40px] flex-1 rounded-xl border px-3 font-mono text-xs"
                        style={{
                          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                          borderColor: 'var(--md-sys-color-outline-variant)',
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => void handleSaveReferral(drop.id)}
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-xl px-4 text-xs font-semibold text-white"
                        style={{ backgroundColor: 'var(--md-sys-color-primary)' }}
                      >
                        {savedDropId === drop.id && <Check className="h-3.5 w-3.5" />}
                        <span>Simpan</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'sources' && (
              <div className="space-y-4">
                <form
                  onSubmit={handleAddSource}
                  className="grid grid-cols-1 gap-2 rounded-2xl border p-3.5 sm:grid-cols-12"
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-low)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                  }}
                >
                  <input
                    type="text"
                    value={newSourceLabel}
                    onChange={(e) => setNewSourceLabel(e.target.value)}
                    placeholder="Nama sumber (mis. Galxe Quests)"
                    className="min-h-[40px] rounded-xl border px-3 text-xs sm:col-span-4"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                    }}
                  />
                  <input
                    type="url"
                    value={newSourceUrl}
                    onChange={(e) => setNewSourceUrl(e.target.value)}
                    placeholder="https://..."
                    className="min-h-[40px] rounded-xl border px-3 font-mono text-xs sm:col-span-5"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                    }}
                  />
                  <select
                    value={newSourceType}
                    onChange={(e) => setNewSourceType(e.target.value as CustomSourceType)}
                    className="min-h-[40px] rounded-xl border px-2 text-xs sm:col-span-3"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                    }}
                  >
                    <option value="web">Web</option>
                    <option value="api">API/JSON</option>
                    <option value="rss">RSS</option>
                    <option value="social">Social</option>
                  </select>
                  <button
                    type="submit"
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white sm:col-span-12"
                    style={{ backgroundColor: 'var(--md-sys-color-primary)' }}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Tambah Custom Source CHV-Scout</span>
                  </button>
                </form>

                <div className="space-y-2">
                  {sources.map((src) => (
                    <div
                      key={src.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-xs"
                      style={{
                        backgroundColor: 'var(--md-sys-color-surface-container-low)',
                        borderColor: 'var(--md-sys-color-outline-variant)',
                      }}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold">
                          {src.label} · <span className="uppercase font-mono text-[10px]">{src.sourceType}</span>
                        </div>
                        <div className="truncate font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                          {src.url}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleToggleSource(src)}
                          className="min-h-[34px] rounded-full border px-3 text-[11px] font-semibold"
                          style={{
                            backgroundColor: src.isActive
                              ? 'var(--md-sys-color-primary)'
                              : 'var(--md-sys-color-surface-container-lowest)',
                            borderColor: 'var(--md-sys-color-outline-variant)',
                            color: src.isActive
                              ? 'var(--md-sys-color-on-primary)'
                              : 'var(--md-sys-color-on-surface-variant)',
                          }}
                        >
                          {src.isActive ? 'Aktif' : 'Nonaktif'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteSource(src.id)}
                          aria-label={`Hapus ${src.label}`}
                          className="flex h-[34px] w-[34px] items-center justify-center rounded-full border text-rose-600 dark:text-rose-300"
                          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
