import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Plus,
  RotateCcw,
  Server,
  ShieldCheck,
  Terminal,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  formatShortAddress,
  WalletKeystoreRecord,
  WalletSession,
} from '../data/chverseData';
import {
  ApiConnectivityError,
  apiRequestJson,
  formatSafeUiError,
  getCustomApiBaseUrl,
  getEffectiveApiBaseUrl,
  isConnectivityFailure,
  probeServerHealth,
  setCustomApiBaseUrl,
} from '../lib/apiConfig';
import { isNativeCapacitor, triggerLightHaptic } from '../lib/capacitorBridge';
import { useDeviceProfile } from '../lib/useDeviceProfile';
import {
  localDevLogin,
  localGetDevAuthStatus,
  localRequestNonce,
  localVerifyWalletSignature,
} from '../lib/localFallbackApi';
import {
  clearSavedKeystore,
  connectAndSignExternalWallet,
  detectInjectedWalletProviders,
  encryptAndSaveKeystore,
  GeneratedInAppWallet,
  generateInAppWallet,
  importWalletFromPhrase,
  launchWalletDeepLink,
  loadSavedKeystore,
  markWalletBackupPending,
  MOBILE_WALLET_DEEPLINKS,
  unlockSavedKeystore,
} from '../lib/walletCrypto';
import { generateWalletInWorker } from '../lib/workerBridge';
import { DynamicMascot } from './DynamicMascot';

interface WalletAuthGateProps {
  onAuthenticated: (session: WalletSession, devAdminToken?: string | null) => void;
  onReplayOnboarding?: () => void;
}

type AuthTab = 'unlock' | 'new' | 'import' | 'connect' | 'dev';

export const WalletAuthGate: React.FC<WalletAuthGateProps> = ({
  onAuthenticated,
  onReplayOnboarding,
}) => {
  const device = useDeviceProfile();
  const [savedKeystore, setSavedKeystore] = useState<WalletKeystoreRecord | null>(() =>
    loadSavedKeystore(),
  );
  const [mode, setMode] = useState<AuthTab>(() => (loadSavedKeystore() ? 'unlock' : 'new'));
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Unlock existing encrypted in-app wallet
  const [unlockPin, setUnlockPin] = useState('');

  // New Wallet flow (Set 6-digit PIN first, then choose "Create & Backup Phrase" or "Backup Nanti -> Home")
  const [draftWallet, setDraftWallet] = useState<GeneratedInAppWallet>(() => generateInAppWallet());
  const [newStep, setNewStep] = useState<'setup_pin' | 'backup_grid' | 'verify_chips'>('setup_pin');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [seedVisible, setSeedVisible] = useState(true);
  const [copiedSeed, setCopiedSeed] = useState(false);

  // Word-chip verification challenge (user picks 3 target words in order from shuffled chips)
  const [selectedChipWords, setSelectedChipWords] = useState<string[]>([]);

  // Import Old Wallet flow
  const [importPhrase, setImportPhrase] = useState('');
  const [importPin, setImportPin] = useState('');
  const [importConfirmPin, setImportConfirmPin] = useState('');

  // Dev Login state
  const [devPin, setDevPin] = useState('');
  const [devNeedsSetup, setDevNeedsSetup] = useState(false);
  const [devUsingEnvPin, setDevUsingEnvPin] = useState(false);
  const [devStandaloneMode, setDevStandaloneMode] = useState(false);

  // Server Endpoint config panel
  const [serverPanelOpen, setServerPanelOpen] = useState(false);
  const [serverDraftUrl, setServerDraftUrl] = useState(() => getCustomApiBaseUrl());
  const [serverProbeState, setServerProbeState] = useState<{
    checking: boolean;
    status: 'idle' | 'online' | 'standalone';
    detail?: string;
  }>({ checking: false, status: 'idle' });

  const detectedProviders = useMemo(() => detectInjectedWalletProviders(), []);
  const seedWords = useMemo(() => draftWallet.mnemonic.split(/\s+/), [draftWallet]);
  const verifyTargetIndices = useMemo(() => [1, 5, 10], []); // Words #2, #6, #11

  const shuffledChipOptions = useMemo(() => {
    const targets = verifyTargetIndices.map((idx) => seedWords[idx]);
    const decoys = [seedWords[0], seedWords[4], seedWords[8]].filter(
      (w) => w && !targets.includes(w),
    );
    const pool = [...targets, ...decoys];
    // Deterministic Fisher-Yates using address char codes
    const arr = [...pool];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const seedChar = draftWallet.address.charCodeAt((i * 3) % draftWallet.address.length);
      const j = seedChar % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [draftWallet.address, seedWords, verifyTargetIndices]);

  useEffect(() => {
    let active = true;
    void probeServerHealth().then((res) => {
      if (!active) return;
      setServerProbeState({
        checking: false,
        status: res.reachable ? 'online' : 'standalone',
        detail: res.reachable
          ? `Server API aktif (${res.latencyMs}ms)`
          : 'Mode On-Device aktif (tanpa ketergantungan server).',
      });
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setErrorMsg(null);
    if (mode !== 'dev') return;
    apiRequestJson<{ needsSetup?: boolean; usingEnvPin?: boolean }>('/api/admin/auth/status')
      .then((d) => {
        setDevNeedsSetup(Boolean(d.needsSetup));
        setDevUsingEnvPin(Boolean(d.usingEnvPin));
        setDevStandaloneMode(false);
      })
      .catch(() => {
        const localStatus = localGetDevAuthStatus();
        setDevNeedsSetup(localStatus.needsSetup);
        setDevUsingEnvPin(false);
        setDevStandaloneMode(true);
      });
  }, [mode]);

  const requestNonce = async (walletAddress: string): Promise<{ message: string; isLocalNonce: boolean }> => {
    try {
      const data = await apiRequestJson<{ message?: string }>('/api/auth/nonce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletAddress }),
      });
      if (data.message) {
        return { message: data.message, isLocalNonce: false };
      }
      throw new ApiConnectivityError('Nonce kosong dari server.');
    } catch (err) {
      if (isConnectivityFailure(err)) {
        const local = localRequestNonce(walletAddress);
        return { message: local.message, isLocalNonce: true };
      }
      throw err;
    }
  };

  const verifyWithBackend = async (
    walletAddress: string,
    signature: string,
    walletType: 'external' | 'in_app',
    isLocalNonce = false,
    reSignLocal?: (localMessage: string) => Promise<string>,
  ) => {
    if (isLocalNonce) {
      const session = localVerifyWalletSignature(walletAddress, signature, walletType);
      onAuthenticated(session);
      return;
    }
    try {
      const data = await apiRequestJson<Partial<WalletSession>>('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletAddress, signature, walletType }),
      });
      if (!data.sessionToken || !data.walletAddress) {
        throw new ApiConnectivityError('Respons verifikasi tidak lengkap.');
      }
      onAuthenticated({
        walletAddress: data.walletAddress,
        walletType,
        sessionToken: data.sessionToken,
        authenticatedAtUtc: data.authenticatedAtUtc ?? new Date().toISOString(),
      });
    } catch (err) {
      if (isConnectivityFailure(err)) {
        if (reSignLocal) {
          const freshLocal = localRequestNonce(walletAddress);
          const freshSig = await reSignLocal(freshLocal.message);
          const retrySession = localVerifyWalletSignature(walletAddress, freshSig, walletType);
          onAuthenticated(retrySession);
          return;
        }
        const retrySession = localVerifyWalletSignature(walletAddress, signature, walletType);
        onAuthenticated(retrySession);
        return;
      }
      throw err;
    }
  };

  const validateNewPins = (): boolean => {
    if (!/^\d{6}$/.test(newPin)) {
      setErrorMsg('PIN keamanan harus terdiri dari tepat 6 digit angka.');
      return false;
    }
    if (newPin !== confirmPin) {
      setErrorMsg('Konfirmasi PIN tidak cocok.');
      return false;
    }
    return true;
  };

  const finalizeInAppWallet = async (walletObj: GeneratedInAppWallet, pin: string, backupPending: boolean) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const saved = await encryptAndSaveKeystore(walletObj.address, walletObj.mnemonic, pin);
      setSavedKeystore(saved);
      markWalletBackupPending(walletObj.address, backupPending);
      const { message, isLocalNonce } = await requestNonce(walletObj.address);
      const signature = await walletObj.wallet.signMessage(message);
      await verifyWithBackend(
        walletObj.address,
        signature,
        'in_app',
        isLocalNonce,
        (localMsg) => walletObj.wallet.signMessage(localMsg),
      );
    } catch (err) {
      setErrorMsg(formatSafeUiError(err, 'Gagal membuat sesi wallet.'));
    } finally {
      setLoading(false);
    }
  };

  const handleProceedToBackupGrid = () => {
    setErrorMsg(null);
    if (!validateNewPins()) return;
    void triggerLightHaptic();
    setNewStep('backup_grid');
  };

  const handleBackupLaterToHome = async () => {
    setErrorMsg(null);
    if (!validateNewPins()) return;
    void triggerLightHaptic();
    await finalizeInAppWallet(draftWallet, newPin, true);
  };

  const handleVerifyChipSelection = async () => {
    const expected = verifyTargetIndices.map((idx) => seedWords[idx]);
    const match =
      selectedChipWords.length === expected.length &&
      selectedChipWords.every((w, i) => w === expected[i]);
    if (!match) {
      setErrorMsg('Urutan kata belum sesuai. Ketuk 3 kata yang diminta sesuai urutan nomornya.');
      return;
    }
    await finalizeInAppWallet(draftWallet, newPin, false);
  };

  const handleImportWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!/^\d{6}$/.test(importPin)) {
      setErrorMsg('PIN keamanan lokal wajib 6 digit angka.');
      return;
    }
    if (importPin !== importConfirmPin) {
      setErrorMsg('Konfirmasi PIN import tidak cocok.');
      return;
    }
    try {
      const restored = importWalletFromPhrase(importPhrase);
      await finalizeInAppWallet(restored, importPin, false);
    } catch (err) {
      setErrorMsg(formatSafeUiError(err, 'Gagal memulihkan recovery phrase.'));
    }
  };

  const handleUnlockWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!savedKeystore) return;
    setErrorMsg(null);
    if (!/^\d{6}$/.test(unlockPin)) {
      setErrorMsg('Masukkan 6 digit PIN keamanan wallet.');
      return;
    }
    setLoading(true);
    try {
      const unlocked = await unlockSavedKeystore(savedKeystore, unlockPin);
      const { message, isLocalNonce } = await requestNonce(unlocked.address);
      const signature = await unlocked.signMessage(message);
      await verifyWithBackend(
        unlocked.address,
        signature,
        'in_app',
        isLocalNonce,
        (localMsg) => unlocked.signMessage(localMsg),
      );
    } catch (err) {
      setErrorMsg(formatSafeUiError(err, 'PIN salah atau sesi gagal diverifikasi.'));
    } finally {
      setLoading(false);
    }
  };

  const handleConnectProvider = async (providerIndex: number) => {
    const picked = detectedProviders[providerIndex];
    if (!picked) return;
    setLoading(true);
    setErrorMsg(null);
    let lastLocalNonceFlag = false;
    try {
      const { walletAddress, signature } = await connectAndSignExternalWallet(
        picked.provider,
        async (addr) => {
          const r = await requestNonce(addr);
          lastLocalNonceFlag = r.isLocalNonce;
          return { message: r.message };
        },
      );
      await verifyWithBackend(
        walletAddress,
        signature,
        'external',
        lastLocalNonceFlag,
        async (localMsg) =>
          String(
            await picked.provider.request({
              method: 'personal_sign',
              params: [localMsg, walletAddress],
            }),
          ),
      );
    } catch (err) {
      setErrorMsg(formatSafeUiError(err, 'Koneksi wallet eksternal dibatalkan.'));
    } finally {
      setLoading(false);
    }
  };

  const handleDevLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanedPin = devPin.trim();
    if (!cleanedPin || (devNeedsSetup && !/^\d{6,12}$/.test(cleanedPin))) {
      setErrorMsg(
        devNeedsSetup
          ? 'PIN Developer baru harus terdiri dari 6–12 digit angka.'
          : 'Masukkan PIN / kunci Developer.',
      );
      return;
    }
    setLoading(true);
    try {
      const data = await apiRequestJson<Partial<WalletSession> & { adminToken?: string }>(
        '/api/auth/dev-login',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pin: cleanedPin, setupIfUnset: devNeedsSetup }),
        },
      );
      if (!data.sessionToken || !data.walletAddress) {
        throw new ApiConnectivityError('Sesi developer tidak valid.');
      }
      onAuthenticated(
        {
          walletAddress: data.walletAddress,
          walletType: 'developer',
          sessionToken: data.sessionToken,
          authenticatedAtUtc: data.authenticatedAtUtc ?? new Date().toISOString(),
        },
        data.adminToken ?? null,
      );
    } catch (err) {
      if (isConnectivityFailure(err)) {
        try {
          const { session, adminToken } = await localDevLogin(cleanedPin, devNeedsSetup);
          onAuthenticated(session, adminToken);
          return;
        } catch (localErr) {
          const localStatus = localGetDevAuthStatus();
          setDevNeedsSetup(localStatus.needsSetup);
          setDevStandaloneMode(true);
          setErrorMsg(formatSafeUiError(localErr, 'Gagal memverifikasi PIN Developer lokal.'));
          return;
        }
      }
      setErrorMsg(formatSafeUiError(err, 'Login Developer gagal.'));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAndTestServer = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const saved = setCustomApiBaseUrl(serverDraftUrl);
    if (!saved.ok) {
      setServerProbeState({ checking: false, status: 'standalone', detail: saved.error });
      return;
    }
    setServerProbeState({ checking: true, status: 'idle' });
    const res = await probeServerHealth();
    setServerProbeState({
      checking: false,
      status: res.reachable ? 'online' : 'standalone',
      detail: res.reachable
        ? `Terhubung (${res.latencyMs}ms · v${res.version ?? 'API'})`
        : 'Server tidak terjangkau — mode lokal on-device aktif otomatis.',
    });
    if (mode === 'dev') {
      apiRequestJson<{ needsSetup?: boolean; usingEnvPin?: boolean }>('/api/admin/auth/status')
        .then((d) => {
          setDevNeedsSetup(Boolean(d.needsSetup));
          setDevUsingEnvPin(Boolean(d.usingEnvPin));
          setDevStandaloneMode(false);
        })
        .catch(() => {
          const localStatus = localGetDevAuthStatus();
          setDevNeedsSetup(localStatus.needsSetup);
          setDevStandaloneMode(true);
        });
    }
  };

  const handleCopySeedPhrase = async () => {
    try {
      await navigator.clipboard.writeText(draftWallet.mnemonic);
      setCopiedSeed(true);
      setTimeout(() => setCopiedSeed(false), 1800);
    } catch {
      setErrorMsg('Salin manual 12 kata ke catatan aman.');
    }
  };

  const handleChipClick = (word: string) => {
    setErrorMsg(null);
    if (selectedChipWords.includes(word)) {
      setSelectedChipWords((prev) => prev.filter((w) => w !== word));
    } else if (selectedChipWords.length < 3) {
      setSelectedChipWords((prev) => [...prev, word]);
    }
  };

  const tabs: Array<{ id: AuthTab; label: string }> = [
    ...(savedKeystore ? [{ id: 'unlock' as const, label: 'Unlock' }] : []),
    { id: 'new', label: 'New Wallet' },
    { id: 'import', label: 'Import Wallet' },
    { id: 'connect', label: 'Connect' },
    { id: 'dev', label: 'Dev Login' },
  ];

  return (
    <div
      className={`chverse-safe-top chverse-safe-bottom chverse-safe-x flex min-h-dvh flex-col items-center ${
        device.isKeyboardOpen ? 'justify-start py-3' : 'justify-center py-5 sm:py-8'
      } ${device.isCompact ? 'px-2.5' : 'px-3 sm:px-6'}`}
      style={{
        background:
          'linear-gradient(180deg, var(--md-sys-color-surface) 0%, var(--md-sys-color-surface-container-low) 100%)',
      }}
    >
      <div className={`w-full space-y-4 ${device.isTabletOrLarger || device.isFoldableExpanded ? 'max-w-2xl' : 'max-w-xl'}`}>
        {/* Top Row with Replay Onboarding & Server Endpoint option */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {onReplayOnboarding ? (
            <button
              type="button"
              onClick={onReplayOnboarding}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Onboarding</span>
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            {serverProbeState.status !== 'idle' && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                  serverProbeState.status === 'online'
                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                    : 'bg-sky-500/12 text-sky-700 dark:text-sky-300'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    serverProbeState.status === 'online' ? 'bg-emerald-500' : 'bg-sky-500'
                  }`}
                />
                <span>{serverProbeState.status === 'online' ? 'API Online' : 'On-Device'}</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => setServerPanelOpen((v) => !v)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 font-mono text-[11px] font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              <Server className="h-3.5 w-3.5" />
              <span>{serverPanelOpen ? 'Tutup Server' : 'Server API'}</span>
            </button>
          </div>
        </div>

        {serverPanelOpen && (
          <form
            onSubmit={handleSaveAndTestServer}
            className="space-y-2.5 border p-4 text-xs shadow-xs"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: '22px',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-bold">Endpoint Backend (Opsional)</span>
              <span className="font-mono text-[10px] text-[var(--md-sys-color-on-surface-variant)]">
                {getEffectiveApiBaseUrl() ? 'Custom / Remote' : 'Relative Origin'}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
              Kosongkan untuk menggunakan default atau isi URL server HTTPS kamu. Jika server sedang offline, autentikasi &amp; data tetap berjalan otomatis di perangkat.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="url"
                value={serverDraftUrl}
                onChange={(e) => setServerDraftUrl(e.target.value)}
                placeholder="https://... (opsional)"
                className="min-h-[42px] flex-1 rounded-full border px-3.5 font-mono text-xs"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-low)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={serverProbeState.checking}
                  className="min-h-[42px] flex-1 rounded-full px-4 text-xs font-bold whitespace-nowrap sm:flex-initial"
                  style={{
                    backgroundColor: 'var(--md-sys-color-primary)',
                    color: 'var(--md-sys-color-on-primary)',
                  }}
                >
                  {serverProbeState.checking ? 'Menguji...' : 'Simpan & Uji'}
                </button>
                {serverDraftUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setServerDraftUrl('');
                      setCustomApiBaseUrl('');
                      setServerProbeState({
                        checking: false,
                        status: 'idle',
                        detail: 'Direset ke default bawaan.',
                      });
                    }}
                    className="min-h-[42px] rounded-full border px-3.5 text-xs font-semibold"
                    style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
            {serverProbeState.detail && (
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--md-sys-color-primary)]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>{serverProbeState.detail}</span>
              </div>
            )}
          </form>
        )}

        {/* Hero Identity */}
        {!device.isKeyboardOpen && (
          <div className="flex items-center gap-3.5 sm:gap-4">
            <DynamicMascot
              animated
              className={`shrink-0 ${device.isCompact ? 'h-12 w-12' : 'h-14 w-14 sm:h-16 sm:w-16'}`}
              alt="CHVerse Mascot"
            />
            <div className="min-w-0">
              <h1 className={`font-display font-bold tracking-tight ${device.isCompact ? 'text-lg' : 'text-xl sm:text-2xl'}`}>
                Akses Wallet CHVerse
              </h1>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                Buat wallet baru 100% lokal, pulihkan seed phrase 12/24 kata, atau hubungkan wallet Web3 eksternal.
              </p>
            </div>
          </div>
        )}

        {/* Auth Surface */}
        <div
          className={`border shadow-sm ${device.densityMode === 'compact' ? 'p-3.5 sm:p-5' : 'p-4 sm:p-6'}`}
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: device.isCompact ? '22px' : '28px',
          }}
        >
          {/* Mode Tabs */}
          <div
            className="no-scrollbar flex gap-1.5 overflow-x-auto border-b pb-3.5"
            style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
          >
            {tabs.map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    void triggerLightHaptic();
                    setMode(tab.id);
                    setErrorMsg(null);
                  }}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: active
                      ? 'var(--md-sys-color-primary)'
                      : 'var(--md-sys-color-surface-container-low)',
                    borderColor: active
                      ? 'var(--md-sys-color-primary)'
                      : 'var(--md-sys-color-outline-variant)',
                    color: active
                      ? 'var(--md-sys-color-on-primary)'
                      : 'var(--md-sys-color-on-surface-variant)',
                  }}
                >
                  {tab.id === 'dev' && <Terminal className="h-3.5 w-3.5" />}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {errorMsg && (
            <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* TAB: UNLOCK SAVED WALLET */}
          {mode === 'unlock' && savedKeystore && (
            <form onSubmit={handleUnlockWallet} className="mt-5 space-y-4">
              <div
                className="flex items-center justify-between gap-3 rounded-2xl border px-4 py-3"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-low)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-[var(--md-sys-color-on-surface-variant)]">
                    Encrypted In-App Keystore
                  </div>
                  <div className="font-mono text-sm font-bold">
                    {formatShortAddress(savedKeystore.walletAddress)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    clearSavedKeystore();
                    setSavedKeystore(null);
                    setUnlockPin('');
                    setMode('new');
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full border px-3 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-300"
                  style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </button>
              </div>

              <div>
                <label
                  htmlFor="unlock-wallet-pin"
                  className="block text-xs font-semibold"
                >
                  PIN 6 Digit Perangkat
                </label>
                <input
                  id="unlock-wallet-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="off"
                  value={unlockPin}
                  onChange={(e) => setUnlockPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="••••••"
                  className="mt-1.5 min-h-[48px] w-full rounded-2xl border px-4 font-mono text-base tracking-[0.4em]"
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-low)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={loading || unlockPin.length !== 6}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-bold shadow-sm transition-opacity disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--md-sys-color-primary)',
                  color: 'var(--md-sys-color-on-primary)',
                }}
              >
                <Lock className="h-4 w-4" />
                <span>{loading ? 'Membuka Wallet...' : 'Buka Wallet & Masuk Home'}</span>
              </button>
            </form>
          )}

          {/* TAB: NEW WALLET (12-WORD + PIN + BACKUP OR DEFER TO HOME) */}
          {mode === 'new' && (
            <div className="mt-5 space-y-4">
              {newStep === 'setup_pin' && (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-base font-bold">
                        Buat Wallet Baru Non-Custodial
                      </h2>
                      <p className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                        Alamat EVM & 12-word phrase baru sudah dibuat 100% offline di perangkatmu. Atur PIN 6 digit untuk mengenkripsinya.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        void generateWalletInWorker().then((w) => {
                          setDraftWallet(w);
                          setSelectedChipWords([]);
                        });
                      }}
                      title="Generate alamat baru (Web Worker)"
                      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border"
                      style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  </div>

                  <div
                    className="rounded-2xl border px-3.5 py-2.5 text-xs"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-low)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                    }}
                  >
                    <span className="text-[var(--md-sys-color-on-surface-variant)]">Alamat Wallet Baru: </span>
                    <span className="font-mono font-semibold break-all">{draftWallet.address}</span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold">PIN 6 Digit Baru</label>
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={6}
                        autoComplete="new-password"
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="6 digit angka"
                        className="mt-1 min-h-[46px] w-full rounded-2xl border px-3.5 font-mono text-sm tracking-[0.28em]"
                        style={{
                          backgroundColor: 'var(--md-sys-color-surface-container-low)',
                          borderColor: 'var(--md-sys-color-outline-variant)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Ulangi PIN 6 Digit</label>
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={6}
                        autoComplete="new-password"
                        value={confirmPin}
                        onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="Ulangi 6 digit"
                        className="mt-1 min-h-[46px] w-full rounded-2xl border px-3.5 font-mono text-sm tracking-[0.28em]"
                        style={{
                          backgroundColor: 'var(--md-sys-color-surface-container-low)',
                          borderColor: 'var(--md-sys-color-outline-variant)',
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleProceedToBackupGrid}
                      className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 text-xs font-bold shadow-xs transition-opacity disabled:opacity-50"
                      style={{
                        backgroundColor: 'var(--md-sys-color-primary)',
                        color: 'var(--md-sys-color-on-primary)',
                      }}
                    >
                      <KeyRound className="h-4 w-4" />
                      <span>Create &amp; Backup Phrase (Direkomendasikan)</span>
                    </button>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void handleBackupLaterToHome()}
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border px-5 text-xs font-semibold transition-colors hover:bg-black/5 disabled:opacity-50 dark:hover:bg-white/5"
                      style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                    >
                      <span>{loading ? 'Menyiapkan Wallet...' : 'Backup Nanti → Masuk Home'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </>
              )}

              {newStep === 'backup_grid' && (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-base font-bold">
                        Catat 12 Kata Recovery Phrase
                      </h2>
                      <p className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                        Simpan urutan 12 kata ini secara offline. Server CHVerse tidak pernah menyimpan frase pemulihanmu.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSeedVisible((v) => !v)}
                      aria-label="Toggle seed visibility"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border"
                      style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                    >
                      {seedVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>

                  <div
                    className={`grid gap-2 ${
                      device.isCompact
                        ? 'grid-cols-2'
                        : device.isTabletOrLarger
                          ? 'grid-cols-4'
                          : 'grid-cols-3'
                    }`}
                  >
                    {seedWords.map((word, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-1.5 rounded-xl border px-2.5 py-2 font-mono text-xs"
                        style={{
                          backgroundColor: 'var(--md-sys-color-surface-container-low)',
                          borderColor: 'var(--md-sys-color-outline-variant)',
                        }}
                      >
                        <span className="text-[10px] text-[var(--md-sys-color-on-surface-variant)] tabular-nums">
                          {idx + 1}.
                        </span>
                        <span className="truncate font-semibold">
                          {seedVisible ? word : '•••••'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => void handleCopySeedPhrase()}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-4 text-xs font-semibold"
                      style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                    >
                      {copiedSeed ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedSeed ? 'Tersalin' : 'Salin Phrase'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedChipWords([]);
                        setNewStep('verify_chips');
                      }}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-xs font-bold shadow-xs"
                      style={{
                        backgroundColor: 'var(--md-sys-color-primary)',
                        color: 'var(--md-sys-color-on-primary)',
                      }}
                    >
                      <span>Verifikasi Urutan Kata</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </>
              )}

              {newStep === 'verify_chips' && (
                <div className="space-y-4">
                  <div>
                    <h2 className="font-display text-base font-bold">
                      Konfirmasi Chip Kata
                    </h2>
                    <p className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                      Ketuk kata ke-{verifyTargetIndices[0] + 1}, ke-{verifyTargetIndices[1] + 1}, dan ke-{verifyTargetIndices[2] + 1} secara berurutan.
                    </p>
                  </div>

                  {/* Selected Order Slots */}
                  <div className="grid grid-cols-3 gap-2">
                    {verifyTargetIndices.map((wordIndex, slotIdx) => {
                      const picked = selectedChipWords[slotIdx];
                      return (
                        <div
                          key={wordIndex}
                          className="flex min-h-[44px] items-center justify-center gap-1 rounded-2xl border px-2 font-mono text-xs font-semibold"
                          style={{
                            backgroundColor: picked
                              ? 'var(--md-sys-color-primary-container)'
                              : 'var(--md-sys-color-surface-container-low)',
                            borderColor: picked
                              ? 'var(--md-sys-color-primary)'
                              : 'var(--md-sys-color-outline-variant)',
                            color: picked
                              ? 'var(--md-sys-color-on-primary-container)'
                              : 'var(--md-sys-color-on-surface-variant)',
                          }}
                        >
                          <span className="text-[10px]">#{wordIndex + 1}</span>
                          <span>{picked || '—'}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Shuffled Selectable Word Chips */}
                  <div className="flex flex-wrap gap-2">
                    {shuffledChipOptions.map((word) => {
                      const picked = selectedChipWords.includes(word);
                      return (
                        <button
                          key={word}
                          type="button"
                          onClick={() => handleChipClick(word)}
                          className="min-h-[40px] rounded-full border px-4 font-mono text-xs font-semibold transition-colors"
                          style={{
                            backgroundColor: picked
                              ? 'var(--md-sys-color-primary)'
                              : 'var(--md-sys-color-surface-container-low)',
                            borderColor: picked
                              ? 'var(--md-sys-color-primary)'
                              : 'var(--md-sys-color-outline-variant)',
                            color: picked
                              ? 'var(--md-sys-color-on-primary)'
                              : 'var(--md-sys-color-on-surface)',
                          }}
                        >
                          {word}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setNewStep('backup_grid')}
                      className="min-h-[44px] rounded-full border px-4 text-xs font-semibold"
                      style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                    >
                      Lihat Phrase
                    </button>
                    <button
                      type="button"
                      disabled={loading || selectedChipWords.length !== 3}
                      onClick={() => void handleVerifyChipSelection()}
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 text-xs font-bold shadow-xs disabled:opacity-50"
                      style={{
                        backgroundColor: 'var(--md-sys-color-primary)',
                        color: 'var(--md-sys-color-on-primary)',
                      }}
                    >
                      <ShieldCheck className="h-4 w-4" />
                      <span>{loading ? 'Mengenkripsi...' : 'Simpan & Masuk Home'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: IMPORT OLD WALLET (12 OR 24 WORDS CLIENT-SIDE) */}
          {mode === 'import' && (
            <form onSubmit={handleImportWallet} className="mt-5 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold">
                  Pulihkan Wallet Lama (12 / 24 Kata)
                </h2>
                <p className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                  Diproses 100% di browser/perangkatmu. Alamat & riwayat My Work akan otomatis tersinkronisasi via verifikasi SIWE.
                </p>
              </div>

              <div>
                <label htmlFor="import-phrase" className="block text-xs font-semibold">
                  Recovery Phrase (Pisahkan dengan spasi)
                </label>
                <textarea
                  id="import-phrase"
                  rows={3}
                  value={importPhrase}
                  onChange={(e) => setImportPhrase(e.target.value)}
                  placeholder="Contoh: abandon ability able about above absent absorb abstract absurd abuse access accident"
                  className="mt-1.5 w-full rounded-2xl border p-3.5 font-mono text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-low)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                  }}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold">PIN Lokal Baru (6 Digit)</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={importPin}
                    onChange={(e) => setImportPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="6 digit angka"
                    className="mt-1 min-h-[44px] w-full rounded-2xl border px-3.5 font-mono text-sm tracking-[0.25em]"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-low)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Ulangi PIN</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={importConfirmPin}
                    onChange={(e) =>
                      setImportConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    placeholder="Ulangi 6 digit"
                    className="mt-1 min-h-[44px] w-full rounded-2xl border px-3.5 font-mono text-sm tracking-[0.25em]"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-low)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !importPhrase.trim() || importPin.length !== 6}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-bold shadow-xs disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--md-sys-color-primary)',
                  color: 'var(--md-sys-color-on-primary)',
                }}
              >
                <Download className="h-4 w-4" />
                <span>{loading ? 'Memulihkan Wallet...' : 'Import & Masuk Home'}</span>
              </button>
            </form>
          )}

          {/* TAB: CONNECT EXTERNAL WALLET */}
          {mode === 'connect' && (
            <div className="mt-5 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold">
                  Hubungkan Wallet Web3 Eksternal
                </h2>
                <p className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                  Autentikasi SIWE bebas biaya gas via MetaMask, OKX Wallet, Phantom, atau WalletConnect.
                </p>
              </div>

              {detectedProviders.length > 0 ? (
                <div className="space-y-2">
                  {detectedProviders.map((prov, index) => (
                    <button
                      key={prov.id}
                      type="button"
                      disabled={loading}
                      onClick={() => void handleConnectProvider(index)}
                      className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors hover:bg-black/5 disabled:opacity-50 dark:hover:bg-white/5"
                      style={{
                        backgroundColor: 'var(--md-sys-color-surface-container-low)',
                        borderColor: 'var(--md-sys-color-outline-variant)',
                      }}
                    >
                      <span className="flex items-center gap-3">
                        <Wallet className="h-5 w-5 text-[var(--md-sys-color-primary)]" />
                        <span>
                          <span className="block text-sm font-semibold">{prov.name}</span>
                          <span className="block text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                            EIP-1193 Terdeteksi · Sign Nonce
                          </span>
                        </span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
                    </button>
                  ))}
                </div>
              ) : (
                <div
                  className="rounded-2xl border p-3.5 text-xs text-[var(--md-sys-color-on-surface-variant)]"
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-low)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                  }}
                >
                  {isNativeCapacitor()
                    ? 'Pilih wallet mobile di bawah untuk membuka browser DApp, atau gunakan tab New Wallet untuk membuat dompet lokal instan.'
                    : 'Ekstensi Web3 belum terdeteksi di browser ini. Gunakan deep-link mobile di bawah atau buat New Wallet di aplikasi.'}
                </div>
              )}

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {MOBILE_WALLET_DEEPLINKS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => void launchWalletDeepLink(item.url)}
                    className="flex min-h-[48px] items-center justify-between gap-2 rounded-2xl border px-3.5 py-2 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                    }}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold">{item.name}</span>
                      <span className="block truncate text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                        {item.subtitle}
                      </span>
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--md-sys-color-on-surface-variant)]" />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setMode('new')}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border px-4 text-xs font-semibold"
                style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
              >
                <Plus className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
                <span>Buat New Wallet Non-Custodial Sekarang</span>
              </button>
            </div>
          )}

          {/* TAB: DEV LOGIN */}
          {mode === 'dev' && (
            <form onSubmit={handleDevLogin} className="mt-5 space-y-4">
              <div>
                <h2 className="font-display flex items-center gap-2 text-base font-bold">
                  <Terminal className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
                  <span>Developer Direct Access</span>
                </h2>
                <p className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                  {devNeedsSetup
                    ? devStandaloneMode
                      ? 'Mode on-device aktif: buat PIN Developer (6–12 digit angka) tersimpan terenkripsi di perangkat untuk akses langsung.'
                      : 'Masuk langsung tanpa wallet. Tetapkan PIN Developer (6–12 digit) untuk pertama kali.'
                    : `Bypass pembuatan wallet & buka akses penuh Dev Console (${
                        devStandaloneMode
                          ? 'PIN perangkat lokal aktif'
                          : devUsingEnvPin
                            ? 'ADMIN_SECRET_PIN aktif'
                            : 'PIN tersimpan di server'
                      }).`}
                </p>
              </div>

              <div>
                <label htmlFor="dev-login-pin" className="block text-xs font-semibold">
                  {devNeedsSetup ? 'Buat PIN Developer (6–12 Digit)' : 'PIN Developer'}
                </label>
                <input
                  id="dev-login-pin"
                  type="password"
                  inputMode={devNeedsSetup ? 'numeric' : 'text'}
                  maxLength={64}
                  autoComplete="off"
                  value={devPin}
                  onChange={(e) =>
                    setDevPin(
                      devNeedsSetup
                        ? e.target.value.replace(/\D/g, '').slice(0, 12)
                        : e.target.value.slice(0, 64),
                    )
                  }
                  placeholder={devNeedsSetup ? 'Minimal 6 digit angka' : 'Masukkan PIN Developer'}
                  className="mt-1.5 min-h-[48px] w-full rounded-2xl border px-4 font-mono text-base tracking-[0.2em]"
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-low)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={loading || (devNeedsSetup ? devPin.length < 6 : devPin.trim().length < 1)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-bold shadow-xs disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--md-sys-color-primary)',
                  color: 'var(--md-sys-color-on-primary)',
                }}
              >
                <Lock className="h-4 w-4" />
                <span>
                  {loading
                    ? 'Memverifikasi Akses...'
                    : devNeedsSetup
                      ? 'Simpan PIN & Masuk Dev Mode'
                      : 'Masuk Langsung (Dev Mode)'}
                </span>
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
          Seed phrase & private key dienkripsi lokal (PBKDF2 + AES-GCM-256) dan tidak pernah dikirim ke server.
        </p>
      </div>
    </div>
  );
};
