import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  AtSign,
  Award,
  Bell,
  BellRing,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  Copy,
  Download,
  ExternalLink,
  Fingerprint,
  Flame,
  Globe,
  Info,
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
  DeviceNotificationPermissionState,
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
import { NotificationsPanel } from './NotificationsPanel';

export type SettingsSubPage = 'main' | 'appearance' | 'updates' | 'server';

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
  devicePermission: DeviceNotificationPermissionState;
  onRequestDevicePermission: () => Promise<void>;
  onSendTestDeviceNotification: () => Promise<void>;
  onToggleConsent: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onRemoveNotification: (id: string) => void;
  onArchiveNotification: (id: string) => void;
  onActionNavigate: (item: NotificationItem) => void;
}> = ({
  notifications,
  consentEnabled,
  devicePermission,
  onRequestDevicePermission,
  onSendTestDeviceNotification,
  onToggleConsent,
  onMarkRead,
  onMarkAllRead,
  onClearAll,
  onRemoveNotification,
  onArchiveNotification,
  onActionNavigate,
}) => (
  <div className="space-y-4">
    <NotificationsPanel
      mode="page"
      notifications={notifications}
      consentEnabled={consentEnabled}
      devicePermission={devicePermission}
      onRequestDevicePermission={onRequestDevicePermission}
      onSendTestDeviceNotification={onSendTestDeviceNotification}
      onToggleConsent={onToggleConsent}
      onMarkRead={onMarkRead}
      onMarkAllRead={onMarkAllRead}
      onClearAll={onClearAll}
      onRemoveNotification={onRemoveNotification}
      onArchiveNotification={onArchiveNotification}
      onActionNavigate={onActionNavigate}
    />
  </div>
);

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
/* 5. Settings View (Image 1 Grouped Minimalist Material You + Sub-Views)     */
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
    className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-150 focus-visible:outline-none"
    style={{
      backgroundColor: checked
        ? 'var(--md-sys-color-primary)'
        : 'var(--md-sys-color-surface-container-high)',
    }}
  >
    <span
      aria-hidden="true"
      className="h-5 w-5 rounded-full shadow-xs transition-transform duration-150 will-change-transform"
      style={{
        backgroundColor: checked
          ? 'var(--md-sys-color-on-primary)'
          : 'var(--md-sys-color-outline)',
        transform: checked ? 'translate3d(20px, 0, 0)' : 'translate3d(0, 0, 0)',
      }}
    />
  </button>
);

const SettingsGroupCard: React.FC<{
  title: string;
  children: React.ReactNode;
}> = ({ title, children }) => (
  <section className="space-y-2">
    <h2 className="px-2 text-xs font-semibold tracking-wide text-[var(--md-sys-color-on-surface-variant)]">
      {title}
    </h2>
    <div
      className="divide-y overflow-hidden border shadow-xs"
      style={{
        backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
        borderColor: 'var(--md-sys-color-outline-variant)',
        borderRadius: '24px',
      }}
    >
      {children}
    </div>
  </section>
);

const SettingsRow: React.FC<{
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  onClick?: () => void;
  danger?: boolean;
}> = ({ icon: Icon, title, subtitle, rightSlot, onClick, danger = false }) => {
  const inner = (
    <>
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            danger ? 'bg-rose-500/12 text-rose-600 dark:text-rose-300' : ''
          }`}
          style={
            danger
              ? undefined
              : {
                  backgroundColor: 'var(--md-sys-color-surface-container)',
                  color: 'var(--md-sys-color-on-surface)',
                }
          }
        >
          <Icon className="h-[18px] w-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[14px] font-medium leading-tight">{title}</div>
          {subtitle && (
            <div className="mt-0.5 truncate text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
              {subtitle}
            </div>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {rightSlot}
        {onClick && (
          <ChevronRight className="h-4 w-4 text-[var(--md-sys-color-on-surface-variant)] opacity-75" />
        )}
      </div>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={() => {
          void triggerLightHaptic();
          onClick();
        }}
        className="flex min-h-[58px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-black/[0.025] active:bg-black/[0.04] dark:hover:bg-white/[0.03]"
        style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
      >
        {inner}
      </button>
    );
  }

  return (
    <div
      className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-2.5 text-left"
      style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
    >
      {inner}
    </div>
  );
};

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

export const SettingsView: React.FC<{
  subPage: SettingsSubPage;
  onChangeSubPage: (sub: SettingsSubPage) => void;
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
  deviceNotificationPermission: DeviceNotificationPermissionState;
  onRequestDeviceNotificationPermission: () => Promise<void>;
  onSendTestDeviceNotification: () => Promise<void>;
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
  installedVersion: string;
  updateInfo: ReleaseUpdateInfo | null;
  isCheckingUpdate: boolean;
  otaDownloadState: OtaDownloadState;
  onCheckUpdate: () => void;
  onDownloadAndInstall: (url: string, fileName: string) => void;
  onInspectUrl: (url: string, label: string) => void;
  onNavigateToAbout: () => void;
  onNavigateToVault: () => void;
  onServerEndpointChanged?: () => void;
  onReplayOnboarding: () => void;
  onClearLocalCache: () => void;
}> = ({
  subPage,
  onChangeSubPage,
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
  deviceNotificationPermission,
  onRequestDeviceNotificationPermission,
  onSendTestDeviceNotification,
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
  installedVersion,
  updateInfo,
  isCheckingUpdate,
  otaDownloadState,
  onCheckUpdate,
  onDownloadAndInstall,
  onInspectUrl,
  onNavigateToAbout,
  onNavigateToVault,
  onServerEndpointChanged,
  onReplayOnboarding,
  onClearLocalCache,
}) => {
  const device = useDeviceProfile();
  const [confirmClearCache, setConfirmClearCache] = useState(false);
  const [cacheClearedMsg, setCacheClearedMsg] = useState(false);
  const [apiUrlInput, setApiUrlInput] = useState(() => getCustomApiBaseUrl());
  const [apiFeedback, setApiFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [testingApi, setTestingApi] = useState(false);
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

  const activePreset = CHVERSE_SEED_PRESETS.find((p) => p.id === seedId) ?? CHVERSE_SEED_PRESETS[0];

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
  const isUpdaterBusy =
    otaDownloadState.stage === 'downloading' ||
    otaDownloadState.stage === 'verifying' ||
    otaDownloadState.stage === 'installing';

  // Sub-page 1: Appearance & Material You
  if (subPage === 'appearance') {
    return (
      <div className="space-y-4 pb-6">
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
                Theme Mode &amp; AMOLED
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
                style={{ backgroundColor: 'var(--md-sys-color-primary-container)' }}
              >
                <DynamicMascot className="h-full w-full" alt="Material You Dynamic Mascot" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold sm:text-sm">Material You Dynamic Color</div>
                <p className="mt-0.5 text-[11px] leading-snug text-[var(--md-sys-color-on-surface-variant)]">
                  Sinkronisasi otomatis warna wallpaper Android 12–17
                </p>
              </div>
            </div>

            <MaterialSwitch
              checked={dynamicColorEnabled}
              onChange={onToggleDynamicColor}
              label="Material You Dynamic Color"
            />
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">
                CHVerse Seed Palette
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
      </div>
    );
  }

  // Sub-page 2: Integrated App Updates (Inside Settings, sensible naming)
  if (subPage === 'updates') {
    return (
      <div className="space-y-4 pb-6">
        <section
          className="space-y-4 border p-5 shadow-xs"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: '26px',
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: 'var(--md-sys-color-primary-container)',
                  color: 'var(--md-sys-color-on-primary-container)',
                }}
              >
                <Download className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold">
                  Pembaruan Aplikasi (In-App Release)
                </h2>
                <p className="mt-0.5 text-xs font-semibold">Versi terpasang: v{effectiveVersion}</p>
                <p className="mt-0.5 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                  Terakhir dicek: {checkedLabel}
                </p>
              </div>
            </div>

            <span
              className="rounded-full px-3 py-1 text-xs font-bold"
              style={{
                backgroundColor: updateAvailable
                  ? 'color-mix(in srgb, #10b981 14%, transparent)'
                  : 'var(--md-sys-color-surface-container-low)',
                color: updateAvailable ? '#059669' : 'var(--md-sys-color-primary)',
              }}
            >
              {isCheckingUpdate
                ? 'Memeriksa...'
                : updateAvailable
                  ? 'Versi Baru Tersedia'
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
                  ) : isUpdaterBusy ? (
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
              disabled={isCheckingUpdate || isUpdaterBusy}
              className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-xs font-bold shadow-xs disabled:opacity-60"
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
                disabled={isUpdaterBusy}
                onClick={() => onDownloadAndInstall(candidateApkUrl, candidateApkName)}
                className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-xs font-bold shadow-xs disabled:opacity-65"
                style={{
                  backgroundColor: 'var(--md-sys-color-primary)',
                  color: 'var(--md-sys-color-on-primary)',
                }}
              >
                {isUpdaterBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                <span>
                  {isUpdaterBusy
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
                className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[var(--md-sys-color-primary)] hover:underline"
              >
                <span>Lihat catatan rilis lengkap di GitHub</span>
                <ExternalLink className="h-3 w-3" />
              </button>
            </div>
          )}
        </section>

        <SettingsGroupCard title="Preferensi Pembaruan Otomatis">
          <SettingsRow
            icon={RefreshCw}
            title="Auto-Check Rilis Terbaru"
            subtitle="Periksa GitHub Releases secara berkala untuk versi Release APK baru"
            rightSlot={
              <MaterialSwitch
                checked={autoCheckUpdatesEnabled}
                onChange={onToggleAutoCheckUpdates}
                label="Auto-Check Rilis Terbaru"
              />
            }
          />
          <SettingsRow
            icon={Download}
            title="Siapkan Paket Rilis di Latar"
            subtitle="Unduh senyap aset Release APK saat perangkat idle"
            rightSlot={
              <MaterialSwitch
                checked={silentOtaEnabled}
                onChange={onToggleSilentOta}
                label="Siapkan Paket Rilis di Latar"
              />
            }
          />
        </SettingsGroupCard>
      </div>
    );
  }

  // Sub-page 3: Server API & Sync
  if (subPage === 'server') {
    return (
      <div className="space-y-4 pb-6">
        <section
          className="space-y-4 border p-5 shadow-xs"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: '26px',
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: 'var(--md-sys-color-primary-container)',
                color: 'var(--md-sys-color-on-primary-container)',
              }}
            >
              <Server className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold">Server API &amp; Sinkronisasi</h2>
              <p className="font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                {getEffectiveApiBaseUrl() || 'Mode On-Device Fallback Aktif'}
              </p>
            </div>
          </div>

          <form onSubmit={(e) => void handleSaveApiEndpoint(e)} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold">Custom Backend Base URL (Opsional)</label>
              <input
                type="url"
                value={apiUrlInput}
                onChange={(e) => setApiUrlInput(e.target.value)}
                placeholder={getEffectiveApiBaseUrl() || 'https://api.domain-kamu.com'}
                className="mt-1.5 min-h-[44px] w-full rounded-2xl border px-3.5 font-mono text-xs"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-low)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={testingApi}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full px-5 text-xs font-bold disabled:opacity-60"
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
                className="min-h-[42px] cursor-pointer rounded-full border px-4 text-xs font-semibold"
                style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
              >
                Reset Default
              </button>
            </div>

            {apiFeedback && (
              <div
                className={`rounded-2xl border px-3.5 py-2.5 text-xs font-medium ${
                  apiFeedback.ok
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                    : 'border-amber-500/35 bg-amber-500/10 text-amber-900 dark:text-amber-200'
                }`}
              >
                {apiFeedback.text}
              </div>
            )}
          </form>
        </section>
      </div>
    );
  }

  // Main Settings Screen (Grouped Minimalist Cards matching Image 1)
  return (
    <div className="space-y-5 pb-6">
      {/* Group 1: General */}
      <SettingsGroupCard title="General">
        <SettingsRow
          icon={Download}
          title="App Updates"
          subtitle={`Versi v${effectiveVersion}${updateAvailable ? ` · Tersedia v${latestVersion}` : ' · Terbaru'}`}
          rightSlot={
            updateAvailable ? (
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                Update
              </span>
            ) : (
              <span className="font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                v{effectiveVersion}
              </span>
            )
          }
          onClick={() => onChangeSubPage('updates')}
        />

        <SettingsRow
          icon={Palette}
          title="Appearance"
          subtitle={`${activeModeLabel} · ${dynamicColorEnabled ? 'Material You Wallpaper' : activePreset.name}`}
          rightSlot={
            <span
              className="h-4 w-4 rounded-full border shadow-xs"
              style={{
                backgroundColor: activePreset.hex,
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            />
          }
          onClick={() => onChangeSubPage('appearance')}
        />

        <SettingsRow
          icon={Bell}
          title="Real-Time & Push HP"
          subtitle={
            deviceNotificationPermission === 'granted'
              ? 'Notifikasi real-time & push HP aktif'
              : deviceNotificationPermission === 'unsupported'
                ? 'Alert in-app real-time aktif'
                : 'Ketuk Aktifkan agar notifikasi muncul di HP'
          }
          rightSlot={
            <div className="flex items-center gap-2">
              {deviceNotificationPermission !== 'granted' &&
              deviceNotificationPermission !== 'unsupported' ? (
                <button
                  type="button"
                  onClick={() => void onRequestDeviceNotificationPermission()}
                  className="min-h-[30px] cursor-pointer rounded-full px-2.5 text-[11px] font-bold"
                  style={{
                    backgroundColor: 'var(--md-sys-color-primary-container)',
                    color: 'var(--md-sys-color-on-primary-container)',
                  }}
                >
                  Aktifkan
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void onSendTestDeviceNotification()}
                  className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold"
                  style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                >
                  <BellRing className="h-3 w-3 text-[var(--md-sys-color-primary)]" />
                  <span>Test</span>
                </button>
              )}
              <MaterialSwitch
                checked={notificationConsent}
                onChange={onToggleNotificationConsent}
                label="Real-Time & Push HP"
              />
            </div>
          }
        />

        <SettingsRow
          icon={Vibrate}
          title="144Hz Motion & Haptics"
          subtitle="Scroll anti-lag hingga 144Hz & umpan balik getar sentuhan"
          rightSlot={
            <MaterialSwitch
              checked={hapticsEnabled}
              onChange={onToggleHaptics}
              label="144Hz Motion & Haptics"
            />
          }
        />
      </SettingsGroupCard>

      {/* Group 2: Security & Privacy */}
      <SettingsGroupCard title="Security & Privacy">
        <SettingsRow
          icon={Fingerprint}
          title="Biometric & Auto-Lock"
          subtitle="Kunci vault otomatis setelah 5 menit tidak aktif"
          rightSlot={
            <MaterialSwitch
              checked={biometricLockEnabled}
              onChange={onToggleBiometricLock}
              label="Biometric & Auto-Lock"
            />
          }
        />

        <SettingsRow
          icon={Shield}
          title="External Link Phishing Guard"
          subtitle="Periksa keamanan HTTPS & domain sebelum membuka dApp"
          rightSlot={
            <MaterialSwitch
              checked={phishingGuardEnabled}
              onChange={onTogglePhishingGuard}
              label="External Link Phishing Guard"
            />
          }
        />

        <SettingsRow
          icon={Wallet}
          title="Non-Custodial Vault"
          subtitle="Enkripsi PBKDF2 + AES-GCM lokal tanpa kustodi server"
          rightSlot={
            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              Active
            </span>
          }
          onClick={onNavigateToVault}
        />
      </SettingsGroupCard>

      {/* Group 3: Workspace & Data */}
      <SettingsGroupCard title="Workspace & Data">
        <SettingsRow
          icon={Server}
          title="Server API & Sync"
          subtitle={getEffectiveApiBaseUrl() || 'Mode On-Device Engine aktif'}
          onClick={() => onChangeSubPage('server')}
        />

        {isNativeCapacitor() && (
          <SettingsRow
            icon={PictureInPicture2}
            title="Floating PiP Monitor"
            subtitle={pipFeedback || 'Pantau task & radar CHVAi di jendela mengambang'}
            onClick={() => {
              void enterNativeMonitorPip().then((ok) => {
                if (!ok) {
                  setPipFeedback('Mode Picture-in-Picture hanya aktif pada Android 8.0+ saat layar terbuka.');
                } else {
                  setPipFeedback(null);
                }
              });
            }}
          />
        )}

        {canInstall && (
          <SettingsRow
            icon={Smartphone}
            title="Install Web App (PWA)"
            subtitle="Pasang ke layar utama dengan auto-update latar belakang"
            onClick={() => void promptInstall()}
          />
        )}

        {isInstalled && !isNativeCapacitor() && (
          <SettingsRow
            icon={Smartphone}
            title="PWA Standalone Mode"
            subtitle="Terpasang dengan Service Worker auto-update aktif"
            rightSlot={
              <span className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                Installed
              </span>
            }
          />
        )}

        <SettingsRow
          icon={RotateCcw}
          title="Replay Onboarding"
          subtitle="Tinjau ulang pengenalan 8-Agen CHVAi & keamanan wallet"
          onClick={onReplayOnboarding}
        />

        <SettingsRow
          icon={Info}
          title="About CHVerse Drops"
          subtitle={`Build v${effectiveVersion} · 8 Agen & Ekosistem Resmi`}
          onClick={onNavigateToAbout}
        />

        <div className="px-4 py-3" style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}>
          {!confirmClearCache ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/12 text-rose-600 dark:text-rose-300">
                  <Trash2 className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0">
                  <div className="text-[14px] font-medium leading-tight">
                    Reset Local Research Data
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                    Keystore wallet terenkripsi tetap aman
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCacheClearedMsg(false);
                  setConfirmClearCache(true);
                }}
                className="min-h-[36px] shrink-0 cursor-pointer rounded-full bg-rose-100 px-3.5 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-200 dark:bg-rose-500/20 dark:text-rose-200"
              >
                Reset
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs">
              <p className="font-semibold text-rose-800 dark:text-rose-200">
                Konfirmasi reset cache riset &amp; notifikasi? Keystore wallet TIDAK akan terhapus.
              </p>
              <div className="mt-2.5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClearCache(false)}
                  className="min-h-[34px] cursor-pointer rounded-full border px-3.5 font-semibold"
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
                  className="min-h-[34px] cursor-pointer rounded-full bg-rose-600 px-4 font-bold text-white"
                >
                  Reset Sekarang
                </button>
              </div>
            </div>
          )}

          {cacheClearedMsg && (
            <p className="mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Cache lokal berhasil dibersihkan. Keystore wallet tetap aman.
            </p>
          )}
        </div>
      </SettingsGroupCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. About CHVerse Drops View                                                */
/* -------------------------------------------------------------------------- */
export const AboutView: React.FC<{
  installedVersion: string;
  updateInfo: ReleaseUpdateInfo | null;
  onOpenUpdatesInSettings: () => void;
  onInspectUrl: (url: string, label: string) => void;
}> = ({ installedVersion, updateInfo, onOpenUpdatesInSettings, onInspectUrl }) => {
  const effectiveVersion = installedVersion || updateInfo?.currentVersion || APP_VERSION;
  const updateAvailable = updateInfo?.updateAvailable ?? false;

  return (
    <div className="space-y-6 pb-6">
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
          onClick={onOpenUpdatesInSettings}
          className="flex w-full cursor-pointer items-center justify-between px-5 py-3.5 text-sm transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <span className="text-[var(--md-sys-color-on-surface-variant)]">Pembaruan Aplikasi</span>
          <span className="flex items-center gap-1.5 text-xs font-bold text-[var(--md-sys-color-primary)]">
            <span>{updateAvailable ? `Update v${updateInfo?.latestVersion} Siap` : 'Buka di Settings'}</span>
            <ChevronRight className="h-4 w-4" />
          </span>
        </button>
        <button
          type="button"
          onClick={() => onInspectUrl(APP_GITHUB_URL, `GitHub Repository (${APP_OWNER})`)}
          className="flex w-full cursor-pointer items-center justify-between px-5 py-3.5 text-sm transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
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
