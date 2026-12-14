import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Archive,
  ArchiveRestore,
  ArrowLeft,
  AtSign,
  Award,
  Bell,
  BellOff,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  Copy,
  Download,
  ExternalLink,
  Flame,
  Globe,
  Link2,
  Loader2,
  MessageCircle,
  MessageSquarePlus,
  Palette,
  PictureInPicture2,
  RefreshCw,
  RotateCcw,
  Send,
  Server,
  Shield,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Trophy,
  Vibrate,
  Wallet,
  Wifi,
} from 'lucide-react';
import {
  APP_DESCRIPTION_FULL,
  APP_DESCRIPTION_SHORT,
  APP_GITHUB_URL,
  APP_OWNER,
  APP_PACKAGE_ID,
  APP_TAGLINE,
  APP_VERSION,
  CHV_AGENTS,
  CHVERSE_OFFICIAL_SOCIALS,
  COMMUNITY_ALPHA_FEED,
  CommunityDiscussionPost,
  computeHunterTier,
  ConnectedSocialHandles,
  DEFAULT_VERSION_CHANGELOG,
  formatShortAddress,
  HUNTER_LEADERBOARD,
  NotificationItem,
  OFFICIAL_EXCHANGE_PARTNERS,
  ReleaseUpdateInfo,
  REWARD_MILESTONES,
  SOCIAL_CONNECT_SPECS,
  SocialConnectPlatformId,
  WalletSession,
  WEB3_ECOSYSTEM_PARTNERS,
  WorkEntry,
} from '../data/chverseData';
import {
  getCustomApiBaseUrl,
  getEffectiveApiBaseUrl,
  probeServerHealth,
  setCustomApiBaseUrl,
} from '../lib/apiConfig';
import { isNativeCapacitor, triggerLightHaptic } from '../lib/capacitorBridge';
import {
  enterNativeMonitorPip,
  formatApkBytes,
  isDebugApkReference,
  OtaDownloadState,
  resolveSafeReleaseAsset,
} from '../lib/otaUpdater';
import { usePWAInstall } from '../lib/pwaSync';
import { useDeviceProfile } from '../lib/useDeviceProfile';
import { CHVERSE_SEED_PRESETS, ShapeDensity, ThemeMode } from '../theme/materialYou';
import { AppearanceVisualPicker } from './AppearanceVisualPicker';
import { DynamicMascot, ProfileMascotAvatar } from './DynamicMascot';

const SecondaryBackBar: React.FC<{
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}> = ({ title, subtitle, onBack, rightSlot }) => (
  <div className="flex flex-wrap items-start justify-between gap-4">
    <div className="flex items-start gap-3">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali"
          className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border shadow-xs transition-all hover:-translate-x-0.5 active:scale-95"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
      )}
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && (
          <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">{subtitle}</p>
        )}
      </div>
    </div>
    {rightSlot}
  </div>
);

function SocialPlatformIcon({ platform, className = 'h-4 w-4' }: { platform: string; className?: string }) {
  const p = platform.toLowerCase();
  if (p.includes('telegram')) return <Send className={className} />;
  if (p === 'x' || p.includes('twitter')) return <AtSign className={className} />;
  if (p.includes('discord')) return <MessageCircle className={className} />;
  if (p.includes('github')) return <Compass className={className} />;
  if (p.includes('portfolio')) return <Globe className={className} />;
  return <Link2 className={className} />;
}

/* -------------------------------------------------------------------------- */
/* 1. Profile View                                                            */
/* -------------------------------------------------------------------------- */
export const ProfileView: React.FC<{
  session: WalletSession;
  alias: string;
  bio: string;
  onSaveIdentity: (alias: string, bio: string) => void;
  totalXp: number;
  works: WorkEntry[];
  connectedSocials: ConnectedSocialHandles;
  onSaveSocialHandle: (platform: SocialConnectPlatformId, value: string) => void;
  onBack?: () => void;
}> = ({
  session,
  alias,
  bio,
  onSaveIdentity,
  totalXp,
  works,
  connectedSocials,
  onSaveSocialHandle,
  onBack,
}) => {
  const [editingIdentity, setEditingIdentity] = useState(false);
  const [draftAlias, setDraftAlias] = useState(alias);
  const [draftBio, setDraftBio] = useState(bio);
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [editingSocial, setEditingSocial] = useState<SocialConnectPlatformId | null>(null);
  const [socialDraft, setSocialDraft] = useState('');

  const { current: tier } = computeHunterTier(totalXp);
  const requiredSocialsFilled = SOCIAL_CONNECT_SPECS.filter(
    (s) => s.requiredForDrops && Boolean(connectedSocials[s.id]?.trim()),
  ).length;
  const requiredTotal = SOCIAL_CONNECT_SPECS.filter((s) => s.requiredForDrops).length;
  const completedTasks = works.reduce(
    (acc, w) => acc + w.tasks.filter((t) => t.completed).length,
    0,
  );
  const readinessPct = Math.round(((requiredSocialsFilled + 1) / (requiredTotal + 1)) * 100);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(session.walletAddress);
      setCopiedAddr(true);
      setTimeout(() => setCopiedAddr(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-5">
      <SecondaryBackBar
        title="Hunter Profile"
        subtitle="Identitas Web3, keterikatan wallet non-custodial, & kesiapan akun sosial."
        onBack={onBack}
      />

      {/* Profile Hero Card */}
      <section
        className="border p-5 shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <ProfileMascotAvatar sizeClass="h-18 w-18" paddingClass="p-2" animated />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold">
                  {alias || 'CHVerse Hunter'}
                </h2>
                <span
                  className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white"
                  style={{ backgroundColor: tier.badgeColor }}
                >
                  {tier.name}
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                {bio || 'Aktif meneliti testnet & airdrop terkurasi 8 Agen CHVAi.'}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-xs">
                <span className="font-semibold text-[var(--md-sys-color-primary)]">
                  {formatShortAddress(session.walletAddress)}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-sans font-semibold"
                  style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                >
                  {copiedAddr ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedAddr ? 'Disalin' : 'Salin'}</span>
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setDraftAlias(alias);
              setDraftBio(bio);
              setEditingIdentity((v) => !v);
            }}
            className="min-h-[40px] rounded-full border px-4 text-xs font-semibold"
            style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
          >
            {editingIdentity ? 'Batal' : 'Edit Profil'}
          </button>
        </div>

        {editingIdentity && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSaveIdentity(draftAlias.trim() || 'CHVerse Hunter', draftBio.trim());
              setEditingIdentity(false);
            }}
            className="mt-4 space-y-3 border-t pt-4"
            style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold">Nama / Alias Hunter</label>
                <input
                  type="text"
                  maxLength={32}
                  value={draftAlias}
                  onChange={(e) => setDraftAlias(e.target.value)}
                  placeholder="Mis. SatoshiHunter"
                  className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-xs"
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-low)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Bio Riset Singkat</label>
                <input
                  type="text"
                  maxLength={90}
                  value={draftBio}
                  onChange={(e) => setDraftBio(e.target.value)}
                  placeholder="Fokus L1 Testnet, DeFi, & Node"
                  className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-xs"
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-low)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                  }}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="min-h-[40px] rounded-full px-5 text-xs font-bold"
                style={{
                  backgroundColor: 'var(--md-sys-color-primary)',
                  color: 'var(--md-sys-color-on-primary)',
                }}
              >
                Simpan Identitas
              </button>
            </div>
          </form>
        )}

        {/* Stats Strip */}
        <div
          className="mt-4 grid grid-cols-3 gap-3 border-t pt-4 text-center"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <div>
            <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">Total XP</div>
            <div className="font-mono text-lg font-bold tabular-nums text-[var(--md-sys-color-primary)]">
              {totalXp}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">Task Selesai</div>
            <div className="font-mono text-lg font-bold tabular-nums">{completedTasks}</div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">Kesiapan Drops</div>
            <div className="font-mono text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {readinessPct}%
            </div>
          </div>
        </div>
      </section>

      {/* Social Handles Readiness */}
      <section
        className="border p-5 shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <h2 className="font-display text-base font-bold">Social Handles Kualifikasi</h2>
        <p className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
          Simpan handle Telegram, X, Discord, dan GitHub secara lokal agar siap verifikasi kampanye.
        </p>

        <div className="mt-3 space-y-2">
          {SOCIAL_CONNECT_SPECS.map((spec) => {
            const current = connectedSocials[spec.id] || '';
            const editing = editingSocial === spec.id;
            return (
              <div
                key={spec.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-xs"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-low)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
              >
                <div className="min-w-0">
                  <div className="font-semibold">
                    {spec.name}{' '}
                    {spec.requiredForDrops && (
                      <span className="text-[10px] font-medium text-[var(--md-sys-color-primary)]">
                        · Utama
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                    {current || spec.helper}
                  </div>
                </div>

                {editing ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      onSaveSocialHandle(spec.id, socialDraft);
                      setEditingSocial(null);
                    }}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      type="text"
                      value={socialDraft}
                      onChange={(e) => setSocialDraft(e.target.value)}
                      placeholder={spec.placeholder}
                      className="min-h-[38px] w-36 rounded-full border px-3 text-xs"
                      style={{
                        backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                        borderColor: 'var(--md-sys-color-outline-variant)',
                      }}
                    />
                    <button
                      type="submit"
                      className="min-h-[38px] rounded-full px-3.5 text-xs font-bold"
                      style={{
                        backgroundColor: 'var(--md-sys-color-primary)',
                        color: 'var(--md-sys-color-on-primary)',
                      }}
                    >
                      Simpan
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSocialDraft(current);
                      setEditingSocial(spec.id);
                    }}
                    className="min-h-[38px] rounded-full border px-3.5 text-xs font-semibold"
                    style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                  >
                    {current ? 'Ubah' : 'Atur'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Rewards View (Daily Check-In Streak, XP & Tier, Milestones)             */
/* -------------------------------------------------------------------------- */
export interface RewardsState {
  streakDays: number;
  lastCheckInDate: string | null; // YYYY-MM-DD UTC
  checkInBonusXp: number;
  claimedMilestoneIds: string[];
}

export const RewardsView: React.FC<{
  rewardsState: RewardsState;
  works: WorkEntry[];
  totalXp: number;
  onDailyCheckIn: () => void;
  onClaimMilestone: (milestoneId: string, bonusXp: number) => void;
  onBack?: () => void;
}> = ({
  rewardsState,
  works,
  totalXp,
  onDailyCheckIn,
  onClaimMilestone,
  onBack,
}) => {
  const todayUtc = new Date().toISOString().slice(0, 10);
  const checkedInToday = rewardsState.lastCheckInDate === todayUtc;
  const { current: tier, next: nextTier, progressPct } = computeHunterTier(totalXp);

  const completedTasksCount = works.reduce(
    (acc, w) => acc + w.tasks.filter((t) => t.completed).length,
    0,
  );

  const isConditionMet = (cond: 'streak_3' | 'work_2' | 'tasks_5' | 'xp_250') => {
    if (cond === 'streak_3') return rewardsState.streakDays >= 3;
    if (cond === 'work_2') return works.length >= 2;
    if (cond === 'tasks_5') return completedTasksCount >= 5;
    return totalXp >= 250;
  };

  return (
    <div className="space-y-5">
      <SecondaryBackBar
        title="Rewards & Hunter Tier"
        subtitle="Check-in harian, streak riset, dan pencapaian milestone airdrop."
        onBack={onBack}
      />

      {/* Daily Check-In + Hunter Tier Bento */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section
          className="flex flex-col justify-between border p-5 shadow-xs"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: 'var(--md-shape-card)',
          }}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                <Flame className="h-4 w-4" />
                <span>Daily Streak</span>
              </span>
              <span className="font-mono text-xs font-bold tabular-nums text-[var(--md-sys-color-primary)]">
                +{rewardsState.checkInBonusXp} XP Check-In
              </span>
            </div>
            <div className="mt-2 font-mono text-3xl font-bold tabular-nums">
              {rewardsState.streakDays} Hari
            </div>
            <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              Check-in setiap hari untuk menjaga momentum klaim +25 XP harian.
            </p>
          </div>

          <button
            type="button"
            disabled={checkedInToday}
            onClick={() => {
              void triggerLightHaptic();
              onDailyCheckIn();
            }}
            className="mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-5 text-xs font-bold shadow-xs transition-opacity disabled:opacity-55"
            style={{
              backgroundColor: checkedInToday
                ? 'var(--md-sys-color-primary-container)'
                : 'var(--md-sys-color-primary)',
              color: checkedInToday
                ? 'var(--md-sys-color-on-primary-container)'
                : 'var(--md-sys-color-on-primary)',
            }}
          >
            {checkedInToday ? <CheckCircle2 className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
            <span>{checkedInToday ? 'Check-In Hari Ini Selesai' : 'Check-In Hari Ini (+25 XP)'}</span>
          </button>
        </section>

        <section
          className="flex flex-col justify-between border p-5 shadow-xs"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: 'var(--md-shape-card)',
          }}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--md-sys-color-primary)]">
                <Award className="h-4 w-4" />
                <span>Hunter Tier</span>
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                style={{ backgroundColor: tier.badgeColor }}
              >
                {tier.name}
              </span>
            </div>
            <div className="mt-2 font-mono text-3xl font-bold tabular-nums">
              {totalXp} <span className="text-sm font-normal text-[var(--md-sys-color-on-surface-variant)]">XP</span>
            </div>
            <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              {tier.perk}
            </p>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="text-[var(--md-sys-color-on-surface-variant)]">
                {nextTier ? `Menuju ${nextTier.name} (${nextTier.minXp} XP)` : 'Tier Tertinggi Tercapai'}
              </span>
              <span className="font-mono tabular-nums">{progressPct}%</span>
            </div>
            <div
              className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--md-sys-color-surface-container-high)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progressPct}%`,
                  backgroundColor: tier.badgeColor,
                }}
              />
            </div>
          </div>
        </section>
      </div>

      {/* Milestone Rewards */}
      <section
        className="border p-5 shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
          <h2 className="font-display text-base font-bold">Milestone Pencapaian</h2>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {REWARD_MILESTONES.map((ms) => {
            const claimed = rewardsState.claimedMilestoneIds.includes(ms.id);
            const eligible = isConditionMet(ms.conditionType);
            return (
              <div
                key={ms.id}
                className="flex flex-col justify-between rounded-2xl border p-4"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-low)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold">{ms.title}</span>
                    <span className="font-mono text-xs font-bold text-[var(--md-sys-color-primary)]">
                      +{ms.xpBonus} XP
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                    {ms.description}
                  </p>
                  <div className="mt-2 font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                    Syarat: {ms.requirementLabel}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={claimed || !eligible}
                  onClick={() => {
                    void triggerLightHaptic();
                    onClaimMilestone(ms.id, ms.xpBonus);
                  }}
                  className="mt-3 min-h-[40px] w-full rounded-full px-4 text-xs font-bold transition-opacity disabled:opacity-50"
                  style={{
                    backgroundColor: claimed
                      ? 'var(--md-sys-color-primary-container)'
                      : eligible
                        ? 'var(--md-sys-color-primary)'
                        : 'var(--md-sys-color-surface-container-high)',
                    color: claimed
                      ? 'var(--md-sys-color-on-primary-container)'
                      : eligible
                        ? 'var(--md-sys-color-on-primary)'
                        : 'var(--md-sys-color-on-surface-variant)',
                  }}
                >
                  {claimed ? 'Sudah Diklaim' : eligible ? 'Klaim Bonus XP' : 'Belum Memenuhi Syarat'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Notifications View                                                      */
/* -------------------------------------------------------------------------- */
export const NotificationsView: React.FC<{
  notifications: NotificationItem[];
  consentEnabled: boolean;
  onToggleConsent: () => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onRemoveNotification: (id: string) => void;
  onArchiveNotification: (id: string) => void;
  onOpenUpdater?: () => void;
  onBack?: () => void;
}> = ({
  notifications,
  consentEnabled,
  onToggleConsent,
  onMarkAllRead,
  onClearAll,
  onRemoveNotification,
  onArchiveNotification,
  onOpenUpdater,
  onBack,
}) => {
  const [cat, setCat] = useState<'All' | 'System' | 'Airdrop' | 'Updates' | 'Archived'>('All');
  const activeList = notifications.filter((n) => !n.archived);
  const archivedList = notifications.filter((n) => n.archived);
  const filtered =
    cat === 'Archived'
      ? archivedList
      : cat === 'All'
        ? activeList
        : activeList.filter((n) => n.category === cat);
  const hasUnread = activeList.some((n) => !n.read);

  return (
    <div className="space-y-5">
      <SecondaryBackBar
        title="Notifications"
        subtitle="Opt-in notification channels, CHV-Track alerts & OTA APK release notifications."
        onBack={onBack}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleConsent}
              className="min-h-[40px] rounded-full border px-4 py-2 text-xs font-semibold shadow-xs transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              Alerts: {consentEnabled ? 'Opted In' : 'Paused'}
            </button>
            <button
              type="button"
              onClick={onMarkAllRead}
              disabled={!hasUnread}
              className="min-h-[40px] rounded-full px-4 py-2 text-xs font-bold shadow-xs transition-opacity disabled:opacity-45"
              style={{
                backgroundColor: 'var(--md-sys-color-primary)',
                color: 'var(--md-sys-color-on-primary)',
              }}
            >
              Mark All Read
            </button>
            <button
              type="button"
              onClick={onClearAll}
              disabled={activeList.length === 0}
              className="min-h-[40px] rounded-full border px-4 py-2 text-xs font-semibold shadow-xs transition-opacity hover:bg-rose-50 disabled:opacity-45 dark:hover:bg-rose-500/15"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              Clear All
            </button>
          </div>
        }
      />

      <div className="flex flex-wrap gap-2">
        {(['All', 'System', 'Airdrop', 'Updates', 'Archived'] as const).map((tab) => {
          const label = tab === 'Archived' ? `Archived (${archivedList.length})` : tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setCat(tab)}
              className="min-h-[38px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors"
              style={{
                backgroundColor:
                  cat === tab
                    ? 'var(--md-sys-color-primary)'
                    : 'var(--md-sys-color-surface-container-lowest)',
                borderColor:
                  cat === tab ? 'var(--md-sys-color-primary)' : 'var(--md-sys-color-outline-variant)',
                color:
                  cat === tab
                    ? 'var(--md-sys-color-on-primary)'
                    : 'var(--md-sys-color-on-surface-variant)',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center border px-6 py-12 text-center shadow-xs"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: '24px',
          }}
        >
          <BellOff className="h-9 w-9 text-[var(--md-sys-color-on-surface-variant)]" />
          <div className="font-display mt-3 text-sm font-bold">
            {cat === 'Archived' ? 'Belum ada notifikasi di arsip' : 'Tidak ada notifikasi aktif'}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <SwipeableNotificationCard
              key={n.id}
              item={n}
              onRemove={() => onRemoveNotification(n.id)}
              onArchive={() => onArchiveNotification(n.id)}
              onOpenUpdater={n.actionTarget === 'about' ? onOpenUpdater : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const SwipeableNotificationCard: React.FC<{
  item: NotificationItem;
  onRemove: () => void;
  onArchive: () => void;
  onOpenUpdater?: () => void;
}> = ({ item, onRemove, onArchive, onOpenUpdater }) => {
  const [dragDir, setDragDir] = useState<'none' | 'left' | 'right'>('none');

  return (
    <div className="relative overflow-hidden rounded-[20px]">
      <div
        className={`absolute inset-0 flex items-center justify-between px-5 text-xs font-bold transition-colors ${
          dragDir === 'right'
            ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/25 dark:text-rose-200'
            : dragDir === 'left'
              ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]'
              : 'bg-[var(--md-sys-color-surface-container-low)] text-[var(--md-sys-color-on-surface-variant)]'
        }`}
      >
        <span className="flex items-center gap-1.5">
          <Trash2 className="h-4 w-4" />
          <span>Hapus</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span>{item.archived ? 'Pulihkan' : 'Arsipkan'}</span>
          {item.archived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
        </span>
      </div>

      <motion.div
        drag="x"
        dragConstraints={{ left: -140, right: 140 }}
        dragElastic={0.22}
        dragSnapToOrigin
        onDrag={(_e, info) => {
          if (info.offset.x > 18) setDragDir('right');
          else if (info.offset.x < -18) setDragDir('left');
          else setDragDir('none');
        }}
        onDragEnd={(_e, info) => {
          setDragDir('none');
          if (info.offset.x > 85) onRemove();
          else if (info.offset.x < -85) onArchive();
        }}
        onClick={() => {
          if (onOpenUpdater) onOpenUpdater();
        }}
        className={`relative flex items-start gap-3.5 border p-4 shadow-xs transition-colors ${
          onOpenUpdater ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
        }`}
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor:
            !item.read && !item.archived
              ? 'color-mix(in srgb, var(--md-sys-color-primary) 45%, var(--md-sys-color-outline-variant))'
              : 'var(--md-sys-color-outline-variant)',
          borderRadius: '20px',
          touchAction: 'pan-y',
        }}
      >
        <div
          className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
          style={{
            backgroundColor: 'var(--md-sys-color-primary-container)',
            color: 'var(--md-sys-color-on-primary-container)',
          }}
        >
          {item.actionTarget === 'about' ? <Download className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold">{item.title}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[var(--md-sys-color-on-surface-variant)]">{item.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
              {item.timestampLabel}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
            {item.message}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onArchive();
            }}
            aria-label={item.archived ? 'Pulihkan notifikasi' : 'Arsipkan notifikasi'}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] hover:bg-black/5 dark:hover:bg-white/10"
          >
            {item.archived ? <ArchiveRestore className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            aria-label="Hapus notifikasi"
            className="flex h-8 w-8 items-center justify-center rounded-full text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/15"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Community View (Alpha Feed, Leaderboard, Diskusi, & Partners)           */
/* -------------------------------------------------------------------------- */
export const CommunityView: React.FC<{
  walletAddress: string;
  userAlias: string;
  userXp: number;
  userStreak: number;
  discussions: CommunityDiscussionPost[];
  onAddDiscussion: (topic: string, message: string) => void;
  onInspectUrl: (url: string, label: string) => void;
  onBack?: () => void;
}> = ({
  walletAddress,
  userAlias,
  userXp,
  userStreak,
  discussions,
  onAddDiscussion,
  onInspectUrl,
  onBack,
}) => {
  const device = useDeviceProfile();
  const [sectionTab, setSectionTab] = useState<'alpha' | 'leaderboard' | 'diskusi' | 'partners'>('alpha');
  const [regionFilter, setRegionFilter] = useState<'All' | 'Global' | 'Indonesia' | 'SEA'>('All');
  const [topicInput, setTopicInput] = useState('Testnet Alpha');
  const [messageInput, setMessageInput] = useState('');

  const filteredExchanges =
    regionFilter === 'All'
      ? OFFICIAL_EXCHANGE_PARTNERS
      : OFFICIAL_EXCHANGE_PARTNERS.filter((ex) => ex.region === regionFilter);

  const { current: userTier } = computeHunterTier(userXp);

  const mergedLeaderboard = useMemo(() => {
    const userRow = {
      rank: 0,
      handle: `${userAlias || 'Kamu'} (Kamu)`,
      walletHint: formatShortAddress(walletAddress),
      tier: userTier.name,
      xp: userXp,
      streakDays: userStreak,
      isSelf: true,
    };
    const combined = [
      ...HUNTER_LEADERBOARD.map((r) => ({ ...r, isSelf: false })),
      userRow,
    ].sort((a, b) => b.xp - a.xp);
    return combined.map((row, idx) => ({ ...row, rank: idx + 1 }));
  }, [userAlias, userStreak, userTier.name, userXp, walletAddress]);

  return (
    <div className="space-y-5">
      <SecondaryBackBar
        title="Community"
        subtitle="Alpha feed komunitas, leaderboard hunter, diskusi riset & mitra CHVerse."
        onBack={onBack}
      />

      {/* Community Sub-Tabs */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: 'alpha', label: 'Alpha Feed' },
            { id: 'leaderboard', label: 'Leaderboard' },
            { id: 'diskusi', label: `Diskusi (${discussions.length})` },
            { id: 'partners', label: 'Channels & Partners' },
          ] as const
        ).map((tab) => {
          const active = sectionTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSectionTab(tab.id)}
              className="min-h-[38px] shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors"
              style={{
                backgroundColor: active
                  ? 'var(--md-sys-color-primary)'
                  : 'var(--md-sys-color-surface-container-lowest)',
                borderColor: active
                  ? 'var(--md-sys-color-primary)'
                  : 'var(--md-sys-color-outline-variant)',
                color: active
                  ? 'var(--md-sys-color-on-primary)'
                  : 'var(--md-sys-color-on-surface-variant)',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB: ALPHA FEED */}
      {sectionTab === 'alpha' && (
        <div className="space-y-3">
          {COMMUNITY_ALPHA_FEED.map((post) => (
            <article
              key={post.id}
              className="border p-5 shadow-xs"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
                borderRadius: 'var(--md-shape-card)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[var(--md-sys-color-primary)]">
                  {post.tag} · {post.chain}
                </span>
                <span className="text-[var(--md-sys-color-on-surface-variant)]">{post.postedAt}</span>
              </div>
              <h3 className="font-display mt-1.5 text-base font-bold">{post.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                {post.summary}
              </p>
              <div className="mt-3 text-[11px] font-medium text-[var(--md-sys-color-on-surface-variant)]">
                Oleh <span className="font-semibold text-[var(--md-sys-color-on-surface)]">{post.author}</span> ({post.role})
              </div>
            </article>
          ))}
        </div>
      )}

      {/* TAB: LEADERBOARD */}
      {sectionTab === 'leaderboard' && (
        <section
          className="overflow-hidden border shadow-xs"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: 'var(--md-shape-card)',
          }}
        >
          <div className="divide-y" style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}>
            {mergedLeaderboard.map((row) => (
              <div
                key={`${row.rank}-${row.walletHint}`}
                className="flex items-center justify-between gap-3 px-5 py-3.5 text-xs"
                style={{
                  backgroundColor: row.isSelf
                    ? 'var(--md-sys-color-primary-container)'
                    : 'transparent',
                  color: row.isSelf
                    ? 'var(--md-sys-color-on-primary-container)'
                    : 'var(--md-sys-color-on-surface)',
                }}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="font-mono w-6 text-sm font-bold tabular-nums">
                    #{row.rank}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{row.handle}</div>
                    <div className="font-mono text-[11px] opacity-75">
                      {row.walletHint} · {row.tier}
                    </div>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-mono text-sm font-bold tabular-nums">{row.xp} XP</div>
                  <div className="text-[11px] opacity-75">{row.streakDays}d streak</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB: DISKUSI AIRDROP */}
      {sectionTab === 'diskusi' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!messageInput.trim()) return;
              onAddDiscussion(topicInput.trim() || 'Umum', messageInput.trim());
              setMessageInput('');
            }}
            className="space-y-3 border p-4 shadow-xs sm:p-5"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <div className="flex items-center gap-2 text-sm font-bold">
              <MessageSquarePlus className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
              <span className="font-display">Bagikan Catatan Riset ke Diskusi</span>
            </div>
            <input
              type="text"
              maxLength={40}
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              placeholder="Topik (mis. Monad Testnet, Faucet, Sybil Tip)"
              className="min-h-[42px] w-full rounded-xl border px-3 text-xs"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-low)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            />
            <textarea
              rows={2}
              maxLength={280}
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Tulis pengalaman eksekusi, status faucet, atau temuan terbaru..."
              className="w-full rounded-xl border p-3 text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-low)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!messageInput.trim()}
                className="min-h-[40px] rounded-full px-5 text-xs font-bold disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--md-sys-color-primary)',
                  color: 'var(--md-sys-color-on-primary)',
                }}
              >
                Kirim Catatan
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {discussions.map((post) => (
              <div
                key={post.id}
                className="border p-4 shadow-xs"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                  borderRadius: 'var(--md-shape-card)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[var(--md-sys-color-primary)]">
                    {post.topic}
                  </span>
                  <span className="text-[var(--md-sys-color-on-surface-variant)]">
                    {post.createdAtLabel}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed">{post.message}</p>
                <div className="mt-2 font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                  {post.authorHandle} · {post.walletHint}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: CHANNELS & PARTNERS */}
      {sectionTab === 'partners' && (
        <div className="space-y-6">
          <section className="space-y-3">
            <h2 className="font-display text-base font-bold">Official CHVerse Channels</h2>
            <div
              className={`grid gap-3 ${
                device.gridColumns >= 3
                  ? 'grid-cols-3'
                  : device.gridColumns === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-1'
              }`}
            >
              {CHVERSE_OFFICIAL_SOCIALS.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onInspectUrl(item.url, item.name)}
                  className="flex flex-col justify-between border p-4 text-left shadow-xs transition-transform hover:-translate-y-0.5"
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                    borderRadius: '22px',
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="flex h-9 w-9 items-center justify-center rounded-full text-white shadow-xs"
                        style={{ backgroundColor: item.accentHex }}
                      >
                        <SocialPlatformIcon platform={item.platform} className="h-4 w-4" />
                      </div>
                      <ExternalLink className="h-4 w-4 text-[var(--md-sys-color-on-surface-variant)]" />
                    </div>
                    <h3 className="font-display mt-3 text-sm font-bold">{item.name}</h3>
                    <p className="mt-0.5 font-mono text-xs text-[var(--md-sys-color-primary)]">
                      {item.handle}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                      {item.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
                <h2 className="font-display text-base font-bold">Official Exchange Partners</h2>
              </div>
              <span className="font-mono text-xs font-semibold text-[var(--md-sys-color-primary)]">
                {filteredExchanges.length} Exchanges
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {(['All', 'Global', 'Indonesia', 'SEA'] as const).map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => setRegionFilter(region)}
                  className="min-h-[36px] rounded-full border px-4 py-1 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor:
                      regionFilter === region
                        ? 'var(--md-sys-color-primary)'
                        : 'var(--md-sys-color-surface-container-lowest)',
                    borderColor:
                      regionFilter === region
                        ? 'var(--md-sys-color-primary)'
                        : 'var(--md-sys-color-outline-variant)',
                    color:
                      regionFilter === region
                        ? 'var(--md-sys-color-on-primary)'
                        : 'var(--md-sys-color-on-surface-variant)',
                  }}
                >
                  {region === 'All' ? `All (${OFFICIAL_EXCHANGE_PARTNERS.length})` : region}
                </button>
              ))}
            </div>

            <div
              className={`grid gap-3 ${
                device.gridColumns >= 3
                  ? 'grid-cols-3'
                  : device.gridColumns === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-1'
              }`}
            >
              {filteredExchanges.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => onInspectUrl(ex.url, ex.name)}
                  className="flex flex-col justify-between border p-4 text-left shadow-xs transition-transform hover:-translate-y-0.5"
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                    borderRadius: '20px',
                  }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs">
                          <img
                            src={ex.logo}
                            alt={`${ex.name} official logo`}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold">{ex.name}</div>
                          <div className="truncate text-[11px] font-medium text-[var(--md-sys-color-primary)]">
                            {ex.region} · {ex.tier}
                          </div>
                        </div>
                      </div>
                      <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 text-[var(--md-sys-color-on-surface-variant)]" />
                    </div>
                    <div className="mt-3 text-xs font-semibold">{ex.role}</div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                      {ex.highlights}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
              <h2 className="font-display text-base font-bold">Web3 Ecosystem Partners</h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {WEB3_ECOSYSTEM_PARTNERS.map((partner) => (
                <button
                  key={partner.id}
                  type="button"
                  onClick={() => onInspectUrl(partner.url, partner.name)}
                  className="flex items-start gap-3.5 border p-4 text-left shadow-xs transition-transform hover:-translate-y-0.5"
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                    borderRadius: '20px',
                  }}
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs">
                    <img
                      src={partner.logo}
                      alt={`${partner.name} official logo`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold">{partner.name}</div>
                        <div className="font-mono text-[10px] font-semibold text-[var(--md-sys-color-primary)]">
                          {partner.ticker} · {partner.category}
                        </div>
                      </div>
                      <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--md-sys-color-on-surface-variant)]" />
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                      {partner.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Settings View (Material You, AMOLED, Push, Haptics, Security, Cache)    */
/* -------------------------------------------------------------------------- */
const MaterialSwitch: React.FC<{
  checked: boolean;
  onChange: () => void;
  label: string;
}> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => {
      void triggerLightHaptic();
      onChange();
    }}
    className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-200 focus-visible:outline-none"
    style={{
      backgroundColor: checked
        ? 'var(--md-sys-color-primary)'
        : 'var(--md-sys-color-surface-container-high)',
    }}
  >
    <span
      aria-hidden="true"
      className="h-5 w-5 rounded-full shadow-xs transition-transform duration-200 will-change-transform"
      style={{
        backgroundColor: checked
          ? 'var(--md-sys-color-on-primary)'
          : 'var(--md-sys-color-outline)',
        transform: checked ? 'translate3d(20px, 0, 0)' : 'translate3d(0, 0, 0)',
      }}
    />
  </button>
);

export const SettingsView: React.FC<{
  themeMode: ThemeMode;
  onChangeThemeMode: (mode: ThemeMode) => void;
  dynamicColorEnabled: boolean;
  onToggleDynamicColor: () => void;
  seedId: string;
  onSelectSeed: (id: string, hex: string) => void;
  shapeDensity: ShapeDensity;
  onChangeShapeDensity: (density: ShapeDensity) => void;
  notificationConsent: boolean;
  onToggleNotificationConsent: () => void;
  hapticsEnabled: boolean;
  onToggleHaptics: () => void;
  biometricLockEnabled: boolean;
  onToggleBiometricLock: () => void;
  phishingGuardEnabled: boolean;
  onTogglePhishingGuard: () => void;
  autoCheckUpdatesEnabled: boolean;
  onToggleAutoCheckUpdates: () => void;
  silentOtaEnabled: boolean;
  onToggleSilentOta: () => void;
  onServerEndpointChanged?: () => void;
  onReplayOnboarding: () => void;
  onClearLocalCache: () => void;
  onBack?: () => void;
}> = ({
  themeMode,
  onChangeThemeMode,
  dynamicColorEnabled,
  onToggleDynamicColor,
  seedId,
  onSelectSeed,
  shapeDensity,
  onChangeShapeDensity,
  notificationConsent,
  onToggleNotificationConsent,
  hapticsEnabled,
  onToggleHaptics,
  biometricLockEnabled,
  onToggleBiometricLock,
  phishingGuardEnabled,
  onTogglePhishingGuard,
  autoCheckUpdatesEnabled,
  onToggleAutoCheckUpdates,
  silentOtaEnabled,
  onToggleSilentOta,
  onServerEndpointChanged,
  onReplayOnboarding,
  onClearLocalCache,
  onBack,
}) => {
  const device = useDeviceProfile();
  const [confirmClearCache, setConfirmClearCache] = useState(false);
  const [cacheClearedMsg, setCacheClearedMsg] = useState(false);
  const [apiUrlInput, setApiUrlInput] = useState(() => getCustomApiBaseUrl());
  const [apiFeedback, setApiFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [testingApi, setTestingApi] = useState(false);
  const [serverExpand, setServerExpand] = useState(false);
  const [pipFeedback, setPipFeedback] = useState<string | null>(null);
  const { canInstall, isInstalled, promptInstall } = usePWAInstall();

  const handleSaveApiEndpoint = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = setCustomApiBaseUrl(apiUrlInput);
    if (!res.ok) {
      setApiFeedback({ ok: false, text: res.error || 'URL server tidak valid.' });
      return;
    }
    setApiUrlInput(res.normalized);
    setTestingApi(true);
    try {
      const probe = await probeServerHealth(res.normalized || undefined);
      setApiFeedback({
        ok: probe.reachable,
        text: probe.reachable
          ? `Server terhubung (${probe.latencyMs} ms). Sinkronisasi aktif.`
          : 'Endpoint disimpan. Server belum merespons — mode on-device tetap menjaga semua fitur berjalan lancar.',
      });
      onServerEndpointChanged?.();
    } finally {
      setTestingApi(false);
    }
  };

  const activeModeLabel =
    themeMode === 'system'
      ? 'System'
      : themeMode === 'light'
        ? 'Light'
        : themeMode === 'amoled'
          ? 'AMOLED'
          : 'Dark';

  return (
    <div className="space-y-4 pb-4">
      <SecondaryBackBar
        title="Settings"
        subtitle="Android 17 Material You, background OTA, keamanan & workspace."
        onBack={onBack}
      />

      {/* CARD 1: Appearance & Material You (Matching Screenshot 1) */}
      <section
        className="space-y-4 border p-4 shadow-xs sm:p-5"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '26px',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Palette className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
            <h2 className="font-display text-sm font-bold sm:text-base">
              Appearance &amp; Material You
            </h2>
          </div>
          <span className="text-xs font-semibold text-[var(--md-sys-color-primary)]">
            {activeModeLabel}
          </span>
        </div>

        <AppearanceVisualPicker
          themeMode={themeMode}
          onChangeThemeMode={onChangeThemeMode}
        />

        {/* Material You Dynamic Color Featured Row */}
        <div
          className="flex items-center justify-between gap-3 rounded-[20px] border p-3.5"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl p-1.5 shadow-xs"
              style={{
                backgroundColor: 'var(--md-sys-color-primary-container)',
              }}
            >
              <DynamicMascot className="h-full w-full" alt="Material You Dynamic Mascot" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold sm:text-sm">Material You Dynamic Color</div>
              <p className="mt-0.5 text-[11px] leading-snug text-[var(--md-sys-color-on-surface-variant)]">
                Syncs wallpaper &amp; mascot colors automatically
              </p>
            </div>
          </div>

          <MaterialSwitch
            checked={dynamicColorEnabled}
            onChange={onToggleDynamicColor}
            label="Material You Dynamic Color"
          />
        </div>

        {/* 11 CHVerse Seed Palette Swatch Grid (2 Columns on Mobile) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">
              CHVerse Seed Palette (Overrides Dynamic Wallpaper)
            </span>
            <span className="font-mono text-[10px] font-semibold text-[var(--md-sys-color-primary)]">
              {CHVERSE_SEED_PRESETS.length} Presets
            </span>
          </div>

          <div
            className={`grid gap-2 sm:gap-2.5 ${
              device.isCompact ? 'grid-cols-1' : device.gridColumns >= 3 ? 'grid-cols-3' : 'grid-cols-2'
            }`}
          >
            {CHVERSE_SEED_PRESETS.map((preset) => {
              const active = !dynamicColorEnabled && seedId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    void triggerLightHaptic();
                    onSelectSeed(preset.id, preset.hex);
                  }}
                  className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-2xl border px-3 py-2 text-left transition-colors ${
                    active
                      ? 'ring-2 ring-[var(--md-sys-color-primary)] ring-offset-1 ring-offset-[var(--md-sys-color-surface-container-lowest)]'
                      : 'hover:bg-black/[0.02] dark:hover:bg-white/[0.03]'
                  }`}
                  style={{
                    backgroundColor: active
                      ? 'color-mix(in srgb, var(--md-sys-color-primary-container) 36%, var(--md-sys-color-surface-container-low))'
                      : 'var(--md-sys-color-surface-container-low)',
                    borderColor: active
                      ? 'var(--md-sys-color-primary)'
                      : 'var(--md-sys-color-outline-variant)',
                  }}
                >
                  {preset.launcherImg ? (
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl p-1 shadow-xs"
                      style={{ backgroundColor: preset.hex }}
                    >
                      <img
                        src={preset.launcherImg}
                        alt=""
                        decoding="async"
                        className="h-full w-full rounded-lg object-cover"
                      />
                    </div>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="h-9 w-9 shrink-0 rounded-xl shadow-xs"
                      style={{ backgroundColor: preset.hex }}
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold leading-tight">{preset.name}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                      {preset.hex}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Corner Shape Expressiveness */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <span className="font-medium text-[var(--md-sys-color-on-surface-variant)]">
            Material 3 Shape Density
          </span>
          <div className="flex gap-1.5">
            {(['compact', 'standard', 'expressive'] as ShapeDensity[]).map((sd) => (
              <button
                key={sd}
                type="button"
                onClick={() => onChangeShapeDensity(sd)}
                className="min-h-[34px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold capitalize"
                style={{
                  backgroundColor:
                    shapeDensity === sd
                      ? 'var(--md-sys-color-primary)'
                      : 'var(--md-sys-color-surface-container-low)',
                  borderColor:
                    shapeDensity === sd
                      ? 'var(--md-sys-color-primary)'
                      : 'var(--md-sys-color-outline-variant)',
                  color:
                    shapeDensity === sd
                      ? 'var(--md-sys-color-on-primary)'
                      : 'var(--md-sys-color-on-surface-variant)',
                }}
              >
                {sd}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CARD 2: Alerts & Real-Time Updates */}
      <section
        className="space-y-4 border p-4 shadow-xs sm:p-5"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '26px',
        }}
      >
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--md-sys-color-primary)]">
          <Bell className="h-4 w-4" />
          <span>Alerts &amp; Real-Time Updates</span>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs font-bold sm:text-sm">Notifications Opt-In</div>
              <p className="mt-0.5 text-[11px] leading-snug text-[var(--md-sys-color-on-surface-variant)]">
                Push &amp; Live Updates alerts for new airdrop snapshots &amp; APK releases
              </p>
            </div>
            <MaterialSwitch
              checked={notificationConsent}
              onChange={onToggleNotificationConsent}
              label="Notifications Opt-In"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs font-bold sm:text-sm">Real-Time APK Auto Check</div>
              <p className="mt-0.5 text-[11px] leading-snug text-[var(--md-sys-color-on-surface-variant)]">
                Automatically inspect GitHub Releases for newer signed Release APK builds
              </p>
            </div>
            <MaterialSwitch
              checked={autoCheckUpdatesEnabled}
              onChange={onToggleAutoCheckUpdates}
              label="Real-Time APK Auto Check"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs font-bold sm:text-sm">Silent Background OTA &amp; Radar</div>
              <p className="mt-0.5 text-[11px] leading-snug text-[var(--md-sys-color-on-surface-variant)]">
                Sync CHV-Scout / CHV-Guard &amp; stage release assets quietly when idle
              </p>
            </div>
            <MaterialSwitch
              checked={silentOtaEnabled}
              onChange={onToggleSilentOta}
              label="Silent Background OTA and Radar"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-start gap-2.5">
              <Vibrate className="mt-0.5 h-4 w-4 shrink-0 text-[var(--md-sys-color-on-surface-variant)]" />
              <div className="min-w-0">
                <div className="text-xs font-bold sm:text-sm">Tactile Haptic Feedback</div>
                <p className="mt-0.5 text-[11px] leading-snug text-[var(--md-sys-color-on-surface-variant)]">
                  Subtle Material 3 haptics when switching tabs or completing tasks
                </p>
              </div>
            </div>
            <MaterialSwitch
              checked={hapticsEnabled}
              onChange={onToggleHaptics}
              label="Tactile Haptic Feedback"
            />
          </div>
        </div>
      </section>

      {/* CARD 3: Security & Privacy */}
      <section
        className="space-y-4 border p-4 shadow-xs sm:p-5"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '26px',
        }}
      >
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--md-sys-color-primary)]">
          <Shield className="h-4 w-4" />
          <span>Security &amp; Privacy</span>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs font-bold sm:text-sm">Biometric Login &amp; Auto-Lock</div>
              <p className="mt-0.5 text-[11px] leading-snug text-[var(--md-sys-color-on-surface-variant)]">
                BiometricPrompt Class 3 + 5-minute Vault Auto Lock policy
              </p>
            </div>
            <MaterialSwitch
              checked={biometricLockEnabled}
              onChange={onToggleBiometricLock}
              label="Biometric Login & Auto-Lock"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs font-bold sm:text-sm">External Link Phishing Guard</div>
              <p className="mt-0.5 text-[11px] leading-snug text-[var(--md-sys-color-on-surface-variant)]">
                Inspect domain &amp; HTTPS safety before opening external dApps in Custom Tabs
              </p>
            </div>
            <MaterialSwitch
              checked={phishingGuardEnabled}
              onChange={onTogglePhishingGuard}
              label="External Link Phishing Guard"
            />
          </div>

          <div className="flex items-center justify-between gap-4 pt-1">
            <div className="flex min-w-0 items-center gap-3">
              <Wallet className="h-4 w-4 shrink-0 text-[var(--md-sys-color-primary)]" />
              <div className="min-w-0">
                <div className="text-xs font-bold sm:text-sm">Non-Custodial Research Vault</div>
                <p className="mt-0.5 text-[11px] leading-snug text-[var(--md-sys-color-on-surface-variant)]">
                  PBKDF2 + AES-GCM client keystore, zero server seed custody
                </p>
              </div>
            </div>
            <span className="shrink-0 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              Active
            </span>
          </div>
        </div>
      </section>

      {/* CARD 4: Workspace, Peripherals & Data */}
      <section
        className="space-y-3.5 border p-4 shadow-xs sm:p-5"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '26px',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--md-sys-color-primary)]">
            Workspace &amp; Data
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            <Wifi className="h-3.5 w-3.5" />
            <span>On-Device Engine</span>
          </span>
        </div>

        {/* PWA Install Row (when supported on Web/Preview) */}
        {canInstall && (
          <button
            type="button"
            onClick={() => void promptInstall()}
            className="flex min-h-[46px] w-full cursor-pointer items-center justify-between rounded-2xl border px-3.5 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            style={{
              backgroundColor: 'var(--md-sys-color-primary-container)',
              borderColor: 'color-mix(in srgb, var(--md-sys-color-primary) 28%, transparent)',
              color: 'var(--md-sys-color-on-primary-container)',
            }}
          >
            <span className="flex items-center gap-3">
              <Smartphone className="h-4 w-4 shrink-0" />
              <span>
                <span className="block text-xs font-bold">Install CHVerse Web App (PWA)</span>
                <span className="block text-[10px] opacity-85">
                  Auto-update background Service Worker aktif
                </span>
              </span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0" />
          </button>
        )}

        {isInstalled && !isNativeCapacitor() && (
          <div className="flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-low)',
              borderColor: 'var(--md-sys-color-outline-variant)',
            }}
          >
            <span className="font-semibold">PWA Standalone Mode</span>
            <span className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              Installed · AutoUpdate
            </span>
          </div>
        )}

        {/* Android Interactive Floating PiP Monitor */}
        {isNativeCapacitor() && (
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={async () => {
                const ok = await enterNativeMonitorPip();
                if (!ok) {
                  setPipFeedback('Mode Picture-in-Picture hanya aktif pada Android 8.0+ saat layar tidak terkunci.');
                } else {
                  setPipFeedback(null);
                }
              }}
              className="flex min-h-[46px] w-full cursor-pointer items-center justify-between rounded-2xl border px-3.5 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-low)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              <span className="flex items-center gap-3">
                <PictureInPicture2 className="h-4 w-4 shrink-0 text-[var(--md-sys-color-primary)]" />
                <span>
                  <span className="block text-xs font-bold">Floating PiP / Bubble Monitor</span>
                  <span className="block text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                    Pantau CHV-Track &amp; CHVAi sambil membuka dApp eksternal
                  </span>
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-[var(--md-sys-color-on-surface-variant)]" />
            </button>
            {pipFeedback && (
              <p className="px-1 text-[11px] text-amber-600 dark:text-amber-300">{pipFeedback}</p>
            )}
          </div>
        )}

        {/* Collapsible Server API Config Row */}
        <div
          className="rounded-2xl border px-3.5 py-2.5"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          <button
            type="button"
            onClick={() => setServerExpand((v) => !v)}
            className="flex min-h-[36px] w-full cursor-pointer items-center justify-between gap-2 text-left"
          >
            <span className="flex items-center gap-3">
              <Server className="h-4 w-4 shrink-0 text-[var(--md-sys-color-primary)]" />
              <span>
                <span className="block text-xs font-bold">Server API &amp; Sinkronisasi</span>
                <span className="block truncate font-mono text-[10px] text-[var(--md-sys-color-on-surface-variant)]">
                  {getEffectiveApiBaseUrl() || 'On-device fallback ready'}
                </span>
              </span>
            </span>
            <ChevronRight
              className={`h-4 w-4 shrink-0 text-[var(--md-sys-color-on-surface-variant)] transition-transform ${
                serverExpand ? 'rotate-90' : ''
              }`}
            />
          </button>

          {serverExpand && (
            <form onSubmit={(e) => void handleSaveApiEndpoint(e)} className="mt-3 space-y-2 border-t pt-3" style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}>
              <input
                type="url"
                value={apiUrlInput}
                onChange={(e) => setApiUrlInput(e.target.value)}
                placeholder={getEffectiveApiBaseUrl() || 'https://api.domain-kamu.com'}
                className="min-h-[42px] w-full rounded-xl border px-3 font-mono text-xs"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={testingApi}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-bold disabled:opacity-60"
                  style={{
                    backgroundColor: 'var(--md-sys-color-primary)',
                    color: 'var(--md-sys-color-on-primary)',
                  }}
                >
                  {testingApi && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Simpan &amp; Uji Koneksi</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCustomApiBaseUrl('');
                    setApiUrlInput('');
                    setApiFeedback({
                      ok: true,
                      text: 'Endpoint dikembalikan ke konfigurasi bawaan aplikasi.',
                    });
                    onServerEndpointChanged?.();
                  }}
                  className="min-h-[36px] cursor-pointer rounded-full border px-3.5 text-xs font-semibold"
                  style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                >
                  Reset Default
                </button>
              </div>
              {apiFeedback && (
                <div
                  className={`rounded-xl border px-3 py-2 text-[11px] font-medium ${
                    apiFeedback.ok
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                      : 'border-amber-500/35 bg-amber-500/10 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  {apiFeedback.text}
                </div>
              )}
            </form>
          )}
        </div>

        {/* Replay Onboarding Walkthrough */}
        <button
          type="button"
          onClick={onReplayOnboarding}
          className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 py-1 text-left transition-opacity hover:opacity-80"
        >
          <span className="flex min-w-0 items-center gap-3">
            <RotateCcw className="h-4 w-4 shrink-0 text-[var(--md-sys-color-primary)]" />
            <span className="min-w-0">
              <span className="block text-xs font-bold sm:text-sm">
                Replay Onboarding Walkthrough
              </span>
              <span className="block text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                Revisit the CHVerse safety &amp; 8-Agent feature tour
              </span>
            </span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-[var(--md-sys-color-on-surface-variant)]" />
        </button>

        {/* Reset Local Research Data Row with Rose Pill matching Screenshot 1 */}
        {!confirmClearCache ? (
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex min-w-0 items-center gap-3">
              <Trash2 className="h-4 w-4 shrink-0 text-rose-500" />
              <div className="min-w-0">
                <div className="text-xs font-bold sm:text-sm">Reset Local Research Data</div>
                <p className="mt-0.5 text-[11px] leading-snug text-[var(--md-sys-color-on-surface-variant)]">
                  Clear local cache &amp; restore default alerts (keystore stays encrypted)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setCacheClearedMsg(false);
                setConfirmClearCache(true);
              }}
              className="min-h-[38px] shrink-0 cursor-pointer rounded-full bg-rose-100 px-4 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-200 dark:bg-rose-500/20 dark:text-rose-200 dark:hover:bg-rose-500/30"
            >
              Reset Data
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-xs">
            <p className="font-semibold text-rose-800 dark:text-rose-200">
              Konfirmasi reset cache lokal? Keystore wallet terenkripsi TIDAK akan dihapus.
            </p>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmClearCache(false)}
                className="min-h-[36px] cursor-pointer rounded-full border px-4 font-semibold"
                style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearLocalCache();
                  setConfirmClearCache(false);
                  setCacheClearedMsg(true);
                }}
                className="min-h-[36px] cursor-pointer rounded-full bg-rose-600 px-4 font-bold text-white"
              >
                Reset Sekarang
              </button>
            </div>
          </div>
        )}

        {cacheClearedMsg && (
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            Cache lokal berhasil dibersihkan. Keystore wallet tetap aman.
          </p>
        )}
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. About & OTA APK Updater View                                            */
/* -------------------------------------------------------------------------- */
function formatCheckedAt(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const AboutView: React.FC<{
  installedVersion: string;
  updateInfo: ReleaseUpdateInfo | null;
  isCheckingUpdate: boolean;
  otaDownloadState: OtaDownloadState;
  onCheckUpdate: () => void;
  onDownloadAndInstall: (url: string, fileName: string) => void;
  onInspectUrl: (url: string, label: string) => void;
  onBack?: () => void;
}> = ({
  installedVersion,
  updateInfo,
  isCheckingUpdate,
  otaDownloadState,
  onCheckUpdate,
  onDownloadAndInstall,
  onInspectUrl,
  onBack,
}) => {
  const effectiveVersion = installedVersion || updateInfo?.currentVersion || APP_VERSION;
  const latestVersion = updateInfo?.latestVersion ?? effectiveVersion;
  const updateAvailable = updateInfo?.updateAvailable ?? false;
  const checkedLabel = updateInfo ? formatCheckedAt(updateInfo.checkedAtIso) : 'Baru saja';
  const changelog =
    updateInfo && updateInfo.changelog.length > 0 ? updateInfo.changelog : DEFAULT_VERSION_CHANGELOG;

  const rawApkUrl = isDebugApkReference(updateInfo?.apkDownloadUrl, updateInfo?.apkFileName)
    ? null
    : updateInfo?.apkDownloadUrl;
  const safeRelease = resolveSafeReleaseAsset(
    latestVersion,
    rawApkUrl,
    isDebugApkReference(updateInfo?.apkDownloadUrl, updateInfo?.apkFileName)
      ? null
      : updateInfo?.apkFileName,
  );
  const candidateApkUrl = safeRelease.url;
  const candidateApkName = safeRelease.fileName;
  const isSafeReleaseApk =
    Boolean(candidateApkUrl) &&
    !isDebugApkReference(candidateApkUrl, candidateApkName) &&
    (updateAvailable || Boolean(rawApkUrl));
  const isOtaBusy =
    otaDownloadState.stage === 'downloading' ||
    otaDownloadState.stage === 'verifying' ||
    otaDownloadState.stage === 'installing';

  return (
    <div className="space-y-6">
      <SecondaryBackBar title="About CHVerse Drops" onBack={onBack} />

      <section className="flex flex-col items-center py-2 text-center">
        <div
          className="flex h-20 w-20 items-center justify-center rounded-[22px] p-2.5 shadow-md"
          style={{ backgroundColor: '#160F80' }}
        >
          <img
            src="/chverse_launcher_master.png"
            alt="CHVerse Drops launcher"
            referrerPolicy="no-referrer"
            className="h-full w-full rounded-2xl object-cover"
          />
        </div>
        <h2 className="font-display mt-3.5 text-2xl font-bold tracking-tight">CHVerse Drops</h2>
        <p className="mt-1 text-sm font-semibold text-[var(--md-sys-color-primary)]">
          {APP_TAGLINE}
        </p>
        <p className="mt-2.5 max-w-xl text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
          {APP_DESCRIPTION_SHORT}
        </p>
      </section>

      <section
        className="divide-y overflow-hidden border shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '22px',
        }}
      >
        <div className="flex items-center justify-between px-5 py-3.5 text-sm">
          <span className="text-[var(--md-sys-color-on-surface-variant)]">Versi</span>
          <span className="font-mono font-semibold">v{effectiveVersion}</span>
        </div>
        <div
          className="flex items-center justify-between px-5 py-3.5 text-sm"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <span className="text-[var(--md-sys-color-on-surface-variant)]">Aplikasi ID</span>
          <span className="font-mono font-semibold">{APP_PACKAGE_ID}</span>
        </div>
        <button
          type="button"
          onClick={() => onInspectUrl(APP_GITHUB_URL, `GitHub Repository (${APP_OWNER})`)}
          className="flex w-full items-center justify-between px-5 py-3.5 text-sm transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <span className="text-[var(--md-sys-color-on-surface-variant)]">Pemilik &amp; Sumber Terbuka</span>
          <span className="flex items-center gap-1.5 font-semibold text-[var(--md-sys-color-primary)]">
            <span>{APP_OWNER}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </span>
        </button>
      </section>

      <section
        className="space-y-4 border p-5 shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '24px',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor: 'var(--md-sys-color-primary-container)',
                color: 'var(--md-sys-color-on-primary-container)',
              }}
            >
              <Download className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold sm:text-base">
                Pembaruan Aplikasi (In-App Release OTA)
              </h3>
              <p className="mt-0.5 text-xs font-semibold">Versi terpasang: v{effectiveVersion}</p>
              <p className="mt-0.5 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                Terakhir dicek: {checkedLabel}
              </p>
            </div>
          </div>

          <span
            className="text-xs font-semibold"
            style={{
              color: updateAvailable ? '#059669' : 'var(--md-sys-color-primary)',
            }}
          >
            {isCheckingUpdate
              ? 'Memeriksa...'
              : updateAvailable
                ? 'Release Baru Tersedia'
                : 'Sudah Versi Terbaru'}
          </span>
        </div>

        <div
          className="space-y-2.5 rounded-[18px] border p-4"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--md-sys-color-primary)]">
              Changelog (v{latestVersion})
            </span>
            {isSafeReleaseApk && (
              <span className="font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                {candidateApkName}
                {updateInfo?.apkSizeBytes ? ` · ${formatApkBytes(updateInfo.apkSizeBytes)}` : ''}
              </span>
            )}
          </div>
          <div className="space-y-2">
            {changelog.map((line, i) => (
              <div key={i} className="flex items-start gap-2 text-xs leading-relaxed">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--md-sys-color-primary)]" />
                <span>{line}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Live In-App Download & Installer Progress */}
        {otaDownloadState.stage !== 'idle' && (
          <div
            className={`space-y-2.5 rounded-[18px] border p-4 text-xs ${
              otaDownloadState.stage === 'error'
                ? 'border-rose-500/35 bg-rose-500/10 text-rose-800 dark:text-rose-200'
                : otaDownloadState.stage === 'permission_required'
                  ? 'border-amber-500/35 bg-amber-500/10 text-amber-900 dark:text-amber-200'
                  : 'border-emerald-500/25 bg-emerald-500/8'
            }`}
          >
            <div className="flex items-center justify-between gap-2 font-semibold">
              <span className="flex items-center gap-2">
                {otaDownloadState.stage === 'error' || otaDownloadState.stage === 'permission_required' ? (
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                ) : isOtaBusy ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[var(--md-sys-color-primary)]" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                )}
                <span>
                  {otaDownloadState.stage === 'downloading'
                    ? 'Mengunduh Release APK di Aplikasi...'
                    : otaDownloadState.stage === 'verifying'
                      ? 'Memverifikasi Paket Release...'
                      : otaDownloadState.stage === 'permission_required'
                        ? 'Izin Instalasi Diperlukan'
                        : otaDownloadState.stage === 'installing'
                          ? 'Menjalankan Pemasang Android...'
                          : otaDownloadState.stage === 'completed'
                            ? 'Siap Dipasang'
                            : 'Unduhan Gagal'}
                </span>
              </span>
              <span className="font-mono tabular-nums">{otaDownloadState.progress}%</span>
            </div>

            {otaDownloadState.stage !== 'error' && (
              <div
                className="h-2 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: 'var(--md-sys-color-surface-container-high)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{
                    width: `${Math.max(4, otaDownloadState.progress)}%`,
                    backgroundColor: 'var(--md-sys-color-primary)',
                  }}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] opacity-85">
              <span>{otaDownloadState.message}</span>
              {otaDownloadState.downloadedBytes > 0 && (
                <span className="font-mono tabular-nums">
                  {formatApkBytes(otaDownloadState.downloadedBytes)}
                  {otaDownloadState.totalBytes > 0
                    ? ` / ${formatApkBytes(otaDownloadState.totalBytes)}`
                    : ''}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onCheckUpdate}
            disabled={isCheckingUpdate || isOtaBusy}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full px-5 text-xs font-bold shadow-xs disabled:opacity-60"
            style={{
              backgroundColor: 'var(--md-sys-color-primary-container)',
              color: 'var(--md-sys-color-on-primary-container)',
            }}
          >
            {isCheckingUpdate ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            <span>{isCheckingUpdate ? 'Memeriksa Pembaruan...' : 'Cek Pembaruan Sekarang'}</span>
          </button>

          {isSafeReleaseApk && candidateApkUrl && (
            <button
              type="button"
              disabled={isOtaBusy}
              onClick={() => onDownloadAndInstall(candidateApkUrl, candidateApkName)}
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full px-5 text-xs font-bold shadow-xs disabled:opacity-65"
              style={{
                backgroundColor: 'var(--md-sys-color-primary)',
                color: 'var(--md-sys-color-on-primary)',
              }}
            >
              {isOtaBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              <span>
                {isOtaBusy
                  ? `Mengunduh ${otaDownloadState.progress}%...`
                  : otaDownloadState.stage === 'permission_required'
                    ? 'Lanjutkan Instalasi APK'
                    : isNativeCapacitor()
                      ? `Unduh & Pasang Release (v${latestVersion})`
                      : `Unduh Release APK (v${latestVersion})`}
              </span>
            </button>
          )}
        </div>

        {updateInfo?.releaseUrl && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onInspectUrl(updateInfo.releaseUrl, `GitHub Release v${latestVersion}`)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--md-sys-color-primary)] hover:underline"
            >
              <span>Lihat catatan rilis lengkap di GitHub</span>
              <ExternalLink className="h-3 w-3" />
            </button>
          </div>
        )}
      </section>

      <section
        className="space-y-4 border p-6 text-sm leading-relaxed shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '24px',
        }}
      >
        <h2 className="font-display text-base font-bold">8 Agent CHVAi &amp; Lisensi</h2>
        <p className="text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
          {APP_DESCRIPTION_FULL}
        </p>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {CHV_AGENTS.map((agent) => (
            <div
              key={agent.id}
              className="flex items-start gap-3 rounded-2xl border p-3 text-xs"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-low)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              <img
                src={agent.icon}
                alt={`${agent.name} icon`}
                referrerPolicy="no-referrer"
                className="h-10 w-10 shrink-0 rounded-full object-cover shadow-xs"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold" style={{ color: agent.accentHex }}>
                    {agent.name}
                  </span>
                  <span className="text-[11px] font-medium text-[var(--md-sys-color-on-surface-variant)]">
                    {agent.role}
                  </span>
                </div>
                <p className="mt-1 leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                  {agent.summary}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div
          className="border-t pt-5"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <h3 className="font-display text-sm font-bold">CHVerse Official Social Media</h3>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {CHVERSE_OFFICIAL_SOCIALS.map((social) => (
              <button
                key={social.id}
                type="button"
                onClick={() => onInspectUrl(social.url, social.name)}
                className="flex items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-transform hover:-translate-y-0.5"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-low)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow-xs"
                    style={{ backgroundColor: social.accentHex }}
                  >
                    <SocialPlatformIcon platform={social.platform} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold">{social.name}</div>
                    <div className="truncate font-mono text-[11px] text-[var(--md-sys-color-primary)]">
                      {social.handle}
                    </div>
                  </div>
                </div>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--md-sys-color-on-surface-variant)]" />
              </button>
            ))}
          </div>
        </div>

        <div
          className="border-t pt-4 text-[11px] leading-relaxed text-[var(--md-sys-color-on-surface-variant)]"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <strong>Disclaimer &amp; Lisensi:</strong> CHVerse Drops beroperasi non-custodial. Seluruh kunci pribadi dan frase pemulihan terenkripsi di perangkat pengguna. Informasi riset airdrop disediakan untuk edukasi dan bukan nasihat investasi keuangan.
        </div>
      </section>
    </div>
  );
};
