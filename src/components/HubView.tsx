import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bell,
  Check,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  LogOut,
  Settings,
  Terminal,
  UserCircle2,
  Users,
} from 'lucide-react';
import {
  APP_VERSION,
  computeHunterTier,
  ReleaseUpdateInfo,
  WalletSession,
} from '../data/chverseData';
import {
  isWalletBackupPending,
  loadSavedKeystore,
  markWalletBackupPending,
  unlockSavedKeystore,
} from '../lib/walletCrypto';
import { useDeviceProfile } from '../lib/useDeviceProfile';
import { NavDestination } from './AppShell';
import { ProfileMascotAvatar } from './DynamicMascot';

interface HubViewProps {
  session: WalletSession;
  totalXp: number;
  unreadNotifications: number;
  updateInfo: ReleaseUpdateInfo | null;
  onNavigate: (dest: NavDestination) => void;
  onOpenDevConsole: () => void;
  onDisconnectWallet: () => void;
}

export const HubView: React.FC<HubViewProps> = ({
  session,
  totalXp,
  unreadNotifications,
  updateInfo,
  onNavigate,
  onOpenDevConsole,
  onDisconnectWallet,
}) => {
  const device = useDeviceProfile();
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [revealOpen, setRevealOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [revealedMnemonic, setRevealedMnemonic] = useState<string | null>(null);
  const [pinError, setPinError] = useState<string | null>(null);
  const [backupPending, setBackupPending] = useState<boolean>(() =>
    session.walletType === 'in_app' && isWalletBackupPending(session.walletAddress),
  );

  const { current: tier } = computeHunterTier(totalXp);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(session.walletAddress);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleRevealSeed = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    const keystore = loadSavedKeystore();
    if (!keystore) {
      setPinError('Keystore in-app tidak ditemukan di perangkat ini.');
      return;
    }
    try {
      const unlocked = await unlockSavedKeystore(keystore, pinInput);
      setRevealedMnemonic(unlocked.mnemonic);
      setPinInput('');
      if (backupPending) {
        markWalletBackupPending(session.walletAddress, false);
        setBackupPending(false);
      }
    } catch (err) {
      setPinError(err instanceof Error ? err.message : 'PIN salah.');
    }
  };

  const hubModules: Array<{
    id: NavDestination;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }> = [
    {
      id: 'profile',
      title: 'Profile',
      subtitle: 'Identitas hunter & akun sosial',
      icon: UserCircle2,
    },
    {
      id: 'rewards',
      title: 'Rewards',
      subtitle: `${totalXp} XP · Tier ${tier.name}`,
      icon: Award,
      badge: 'Check-In',
    },
    {
      id: 'notifications',
      title: 'Notifications',
      subtitle: 'CHV-Track & push real-time HP',
      icon: Bell,
      badge: unreadNotifications > 0 ? `${unreadNotifications} baru` : undefined,
    },
    {
      id: 'community',
      title: 'Community',
      subtitle: 'Alpha feed, leaderboard & partners',
      icon: Users,
    },
    {
      id: 'settings',
      title: 'Settings',
      subtitle: 'Appearance, App Updates & keamanan',
      icon: Settings,
      badge: updateInfo?.updateAvailable ? 'Update' : undefined,
    },
    {
      id: 'about',
      title: 'About',
      subtitle: `v${APP_VERSION} · 8-Agent & ekosistem`,
      icon: Info,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Hub &amp; Vault</h1>
        <p className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
          Kelola wallet non-custodial aktif dan akses seluruh modul CHVerse Drops.
        </p>
      </div>

      {/* Deferred Backup Reminder Banner */}
      {backupPending && session.walletType === 'in_app' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-amber-500/35 bg-amber-500/12 p-4 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <div className="font-bold">Recovery Phrase Belum Dibackup</div>
              <p className="mt-0.5 opacity-90">
                Kamu memilih Backup Nanti saat membuat wallet. Buka &amp; catat 12 kata phrase di bawah sekarang agar aset selalu aman.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRevealOpen(true)}
            className="min-h-[38px] rounded-full bg-amber-600 px-4 text-xs font-bold text-white"
          >
            Backup Sekarang
          </button>
        </div>
      )}

      {/* Active Wallet Vault Card */}
      <section
        className="border p-5 shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <ProfileMascotAvatar sizeClass="h-14 w-14" paddingClass="p-2" animated />
            <div className="min-w-0">
              <div className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
                {session.walletType === 'developer'
                  ? 'Developer Direct Session'
                  : session.walletType === 'in_app'
                    ? 'Non-Custodial In-App Wallet (AES-GCM)'
                    : 'External Connected Wallet (SIWE)'}
              </div>
              <div className="mt-0.5 break-all font-mono text-sm font-bold sm:text-base">
                {session.walletAddress}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyAddress()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold"
              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
            >
              {copiedAddress ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedAddress ? 'Tersalin' : 'Salin Alamat'}</span>
            </button>

            <button
              type="button"
              onClick={onDisconnectWallet}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-300"
              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{session.walletType === 'developer' ? 'Keluar Dev Mode' : 'Ganti / Keluar'}</span>
            </button>
          </div>
        </div>

        {/* PIN-Gated Backup Phrase Reveal */}
        {session.walletType === 'in_app' && (
          <div
            className="mt-4 border-t pt-4"
            style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <KeyRound className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
                <span className="font-semibold">Backup 12-Word Recovery Phrase</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRevealOpen((v) => !v);
                  setRevealedMnemonic(null);
                  setPinError(null);
                  setPinInput('');
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold"
                style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
              >
                {revealOpen ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>{revealOpen ? 'Sembunyikan' : 'Tampilkan Phrase'}</span>
              </button>
            </div>

            {revealOpen && (
              <div className="mt-3">
                {revealedMnemonic ? (
                  <div className={`grid gap-2 ${device.isCompact ? 'grid-cols-2' : device.isTabletOrLarger ? 'grid-cols-4' : 'grid-cols-3'}`}>
                    {revealedMnemonic.split(/\s+/).map((w, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border px-2.5 py-2 font-mono text-xs"
                        style={{
                          backgroundColor: 'var(--md-sys-color-surface-container-low)',
                          borderColor: 'var(--md-sys-color-outline-variant)',
                        }}
                      >
                        <span className="mr-1 text-[10px] text-[var(--md-sys-color-on-surface-variant)]">
                          {idx + 1}.
                        </span>
                        <span className="font-semibold">{w}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <form onSubmit={handleRevealSeed} className="flex flex-wrap items-center gap-2">
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="PIN 6-digit"
                      className="min-h-[42px] w-40 rounded-full border px-4 font-mono text-xs tracking-[0.25em]"
                      style={{
                        backgroundColor: 'var(--md-sys-color-surface-container-low)',
                        borderColor: 'var(--md-sys-color-outline-variant)',
                      }}
                    />
                    <button
                      type="submit"
                      disabled={pinInput.length !== 6}
                      className="min-h-[42px] rounded-full px-4 text-xs font-bold disabled:opacity-50"
                      style={{
                        backgroundColor: 'var(--md-sys-color-primary)',
                        color: 'var(--md-sys-color-on-primary)',
                      }}
                    >
                      Buka Phrase
                    </button>
                    {pinError && (
                      <span className="text-xs text-rose-600 dark:text-rose-300">{pinError}</span>
                    )}
                  </form>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Material You Utility Grid for All 6 Secondary Modules */}
      <section className="space-y-3">
        <h2 className="font-display text-base font-bold">Modul Ekosistem</h2>
        <div
          className={`grid gap-3 ${
            device.gridColumns >= 3
              ? 'grid-cols-3'
              : device.isCompact
                ? 'grid-cols-1'
                : 'grid-cols-2'
          }`}
        >
          {hubModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(mod.id)}
                className="flex flex-col justify-between border p-4 text-left shadow-xs transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                  borderRadius: 'var(--md-shape-card)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-2xl"
                    style={{
                      backgroundColor: 'var(--md-sys-color-primary-container)',
                      color: 'var(--md-sys-color-on-primary-container)',
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  {mod.badge && (
                    <span className="font-mono text-[10px] font-bold text-[var(--md-sys-color-primary)]">
                      {mod.badge}
                    </span>
                  )}
                </div>

                <div className="mt-3.5">
                  <div className="font-display text-sm font-bold">{mod.title}</div>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[var(--md-sys-color-on-surface-variant)]">
                    {mod.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Developer Console Card (PIN-Gated / Immediate if Developer Mode) */}
      <button
        type="button"
        onClick={onOpenDevConsole}
        className="flex min-h-[58px] w-full items-center justify-between gap-3 border px-5 py-3.5 text-left shadow-xs transition-colors hover:bg-black/5 dark:hover:bg-white/5"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <span className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: 'var(--md-sys-color-secondary-container)',
              color: 'var(--md-sys-color-on-secondary-container)',
            }}
          >
            <Terminal className="h-5 w-5" />
          </span>
          <span>
            <span className="font-display block text-sm font-bold">
              Developer Console {session.walletType === 'developer' ? '(Unlocked)' : '(PIN-Gated)'}
            </span>
            <span className="block text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
              Kelola referral override &amp; custom scraping sources
            </span>
          </span>
        </span>
        <ChevronRight className="h-4 w-4 text-[var(--md-sys-color-on-surface-variant)]" />
      </button>
    </div>
  );
};
