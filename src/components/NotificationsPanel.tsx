import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Archive,
  ArchiveRestore,
  Bell,
  BellOff,
  BellRing,
  CheckCheck,
  Download,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { NotificationItem } from '../data/chverseData';
import { triggerLightHaptic } from '../lib/capacitorBridge';
import { DeviceNotificationPermissionState } from '../lib/otaUpdater';

export type NotificationsTab = 'unread' | 'read' | 'archived';

interface NotificationsPanelProps {
  mode: 'bar' | 'page';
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
  onViewAllNotifications?: () => void;
  onCloseBar?: () => void;
}

function getBucketForItem(item: NotificationItem, nowMs: number): 'today' | 'yesterday' | 'earlier' {
  if (item.createdAtIso) {
    const dt = new Date(item.createdAtIso);
    if (!Number.isNaN(dt.getTime())) {
      const now = new Date(nowMs);
      const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const startYesterday = startToday - 86_400_000;
      const itemTime = dt.getTime();
      if (itemTime >= startToday) return 'today';
      if (itemTime >= startYesterday) return 'yesterday';
      return 'earlier';
    }
  }
  const lower = item.timestampLabel.toLowerCase();
  if (lower.includes('kemarin') || lower.includes('yesterday')) return 'yesterday';
  if (lower.includes('hari lalu') || lower.includes('info')) return 'earlier';
  return 'today';
}

function formatRealtimeStamp(item: NotificationItem, nowMs: number): string {
  if (!item.createdAtIso) return item.timestampLabel;
  const dt = new Date(item.createdAtIso);
  if (Number.isNaN(dt.getTime())) return item.timestampLabel;
  const diffSec = Math.max(0, Math.floor((nowMs - dt.getTime()) / 1000));
  const timeStr = dt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  if (diffSec < 60) return `Baru saja · ${timeStr}`;
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m lalu · ${timeStr}`;
  const dateStr = dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  return `${dateStr} · ${timeStr}`;
}

export const NotificationsPanel: React.FC<NotificationsPanelProps> = ({
  mode,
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
  onViewAllNotifications,
  onCloseBar,
}) => {
  const [activeTab, setActiveTab] = useState<NotificationsTab>('unread');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [testingPush, setTestingPush] = useState(false);

  // Live relative clock tick every 30s so timestamps stay genuinely real-time
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const unreadItems = useMemo(
    () => notifications.filter((n) => !n.archived && !n.read),
    [notifications],
  );
  const readItems = useMemo(
    () => notifications.filter((n) => !n.archived && n.read),
    [notifications],
  );
  const archivedItems = useMemo(
    () => notifications.filter((n) => Boolean(n.archived)),
    [notifications],
  );

  // Default to 'read' seamlessly only if 'unread' is empty and user hasn't explicitly chosen yet
  const activeList =
    activeTab === 'unread' ? unreadItems : activeTab === 'read' ? readItems : archivedItems;

  const grouped = useMemo(() => {
    const today: NotificationItem[] = [];
    const yesterday: NotificationItem[] = [];
    const earlier: NotificationItem[] = [];
    for (const item of activeList) {
      const b = getBucketForItem(item, nowMs);
      if (b === 'today') today.push(item);
      else if (b === 'yesterday') yesterday.push(item);
      else earlier.push(item);
    }
    return [
      { id: 'today', label: 'Today', items: today },
      { id: 'yesterday', label: 'Yesterday', items: yesterday },
      { id: 'earlier', label: 'Earlier', items: earlier },
    ].filter((g) => g.items.length > 0);
  }, [activeList, nowMs]);

  const handleTestPush = async () => {
    setTestingPush(true);
    try {
      if (devicePermission !== 'granted') {
        await onRequestDevicePermission();
      }
      await onSendTestDeviceNotification();
    } finally {
      setTestingPush(false);
    }
  };

  return (
    <div
      data-no-drawer-swipe="true"
      className={`flex flex-col overflow-hidden border shadow-xl ${
        mode === 'bar'
          ? 'w-full rounded-[26px]'
          : 'w-full rounded-[26px] shadow-xs'
      }`}
      style={{
        backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
        borderColor: 'var(--md-sys-color-outline-variant)',
      }}
    >
      {/* Top Bar Header matching Image 4 */}
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <h2 className="font-display text-lg font-bold tracking-tight sm:text-xl">
            Notifications
          </h2>
          {unreadItems.length > 0 && (
            <span
              className="rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums"
              style={{
                backgroundColor: 'var(--md-sys-color-primary-container)',
                color: 'var(--md-sys-color-on-primary-container)',
              }}
            >
              {unreadItems.length}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {devicePermission !== 'granted' && devicePermission !== 'unsupported' ? (
            <button
              type="button"
              onClick={() => void onRequestDevicePermission()}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[11px] font-bold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              style={{
                backgroundColor: 'var(--md-sys-color-primary-container)',
                borderColor: 'color-mix(in srgb, var(--md-sys-color-primary) 30%, transparent)',
                color: 'var(--md-sys-color-on-primary-container)',
              }}
            >
              <BellRing className="h-3.5 w-3.5" />
              <span>Aktifkan Push HP</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={testingPush}
              onClick={() => void handleTestPush()}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold transition-colors hover:bg-black/5 disabled:opacity-55 dark:hover:bg-white/10"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-low)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              <BellRing className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
              <span>{testingPush ? 'Mengirim...' : 'Test Push HP'}</span>
            </button>
          )}

          {mode === 'page' && (
            <button
              type="button"
              onClick={onToggleConsent}
              className="hidden min-h-[34px] cursor-pointer items-center rounded-full border px-3 text-[11px] font-semibold sm:inline-flex"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-low)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              {consentEnabled ? 'Real-Time On' : 'Paused'}
            </button>
          )}

          {mode === 'bar' && onCloseBar && (
            <button
              type="button"
              onClick={onCloseBar}
              aria-label="Tutup Notification Bar"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          )}
        </div>
      </div>

      {/* Segmented Control Bar: Unread | Read | Archived */}
      <div className="px-4 pb-3 sm:px-5">
        <div
          className="grid grid-cols-3 gap-1 rounded-2xl border p-1"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          {(
            [
              { id: 'unread', label: 'Unread', count: unreadItems.length },
              { id: 'read', label: 'Read', count: readItems.length },
              { id: 'archived', label: 'Archived', count: archivedItems.length },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  void triggerLightHaptic();
                  setActiveTab(tab.id);
                }}
                className="flex min-h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold transition-all"
                style={{
                  backgroundColor: active
                    ? 'var(--md-sys-color-surface-container-lowest)'
                    : 'transparent',
                  color: active
                    ? 'var(--md-sys-color-on-surface)'
                    : 'var(--md-sys-color-on-surface-variant)',
                  boxShadow: active ? '0 1px 3px rgba(15,23,42,0.12)' : 'none',
                }}
              >
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span
                    className="font-mono text-[10px] font-bold tabular-nums opacity-75"
                  >
                    ({tab.count})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Body with Today / Yesterday Groups */}
      <div
        className={`space-y-4 overflow-y-auto px-4 pb-3 sm:px-5 ${
          mode === 'bar' ? 'max-h-[58dvh]' : ''
        }`}
      >
        {grouped.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center rounded-2xl border px-6 py-10 text-center"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-low)',
              borderColor: 'var(--md-sys-color-outline-variant)',
            }}
          >
            <BellOff className="h-8 w-8 text-[var(--md-sys-color-on-surface-variant)]" />
            <div className="font-display mt-2.5 text-sm font-bold">
              {activeTab === 'unread'
                ? 'Semua notifikasi sudah dibaca'
                : activeTab === 'archived'
                  ? 'Belum ada notifikasi di arsip'
                  : 'Belum ada riwayat terbaca'}
            </div>
            <p className="mt-1 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
              Geser kanan untuk hapus · Geser kiri untuk arsipkan kartu notifikasi.
            </p>
          </div>
        ) : (
          grouped.map((group) => {
            const limit = mode === 'bar' ? 2 : 5;
            const isExpanded = Boolean(expandedGroups[group.id]);
            const visibleItems = isExpanded ? group.items : group.items.slice(0, limit);
            const hasMore = group.items.length > limit;

            return (
              <section key={group.id} className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">
                      {group.label}
                    </span>
                    <span
                      className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-md border px-1.5 font-mono text-[11px] font-bold tabular-nums"
                      style={{
                        backgroundColor: 'var(--md-sys-color-surface-container-low)',
                        borderColor: 'var(--md-sys-color-outline-variant)',
                      }}
                    >
                      {group.items.length}
                    </span>
                  </div>

                  {hasMore && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedGroups((prev) => ({
                          ...prev,
                          [group.id]: !isExpanded,
                        }))
                      }
                      className="cursor-pointer text-xs font-semibold text-[var(--md-sys-color-primary)] hover:underline"
                    >
                      {isExpanded ? 'Show Less' : 'View All'}
                    </button>
                  )}
                </div>

                <div className="space-y-2.5">
                  {visibleItems.map((item) => (
                    <SwipeableNotifBarCard
                      key={item.id}
                      item={item}
                      timestampText={formatRealtimeStamp(item, nowMs)}
                      onRemove={() => onRemoveNotification(item.id)}
                      onArchive={() => onArchiveNotification(item.id)}
                      onMarkRead={() => onMarkRead(item.id)}
                      onOpenAction={() => onActionNavigate(item)}
                    />
                  ))}
                </div>
              </section>
            );
          })
        )}
      </div>

      {/* Footer Actions matching Image 4 */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 sm:px-5"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-low)',
          borderColor: 'var(--md-sys-color-outline-variant)',
        }}
      >
        <button
          type="button"
          onClick={() => {
            void triggerLightHaptic();
            onMarkAllRead();
          }}
          disabled={unreadItems.length === 0}
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 text-xs font-semibold transition-opacity hover:opacity-80 disabled:cursor-default disabled:opacity-40"
        >
          <CheckCheck className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
          <span>Mark all as read</span>
        </button>

        <div className="flex items-center gap-2">
          {mode === 'page' && notifications.some((n) => !n.archived) && (
            <button
              type="button"
              onClick={onClearAll}
              className="min-h-[38px] cursor-pointer rounded-xl border px-3 text-xs font-semibold transition-colors hover:bg-rose-50 dark:hover:bg-rose-500/15"
              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
            >
              Clear Active
            </button>
          )}

          {mode === 'bar' && onViewAllNotifications && (
            <button
              type="button"
              onClick={() => {
                void triggerLightHaptic();
                onViewAllNotifications();
              }}
              className="min-h-[38px] cursor-pointer rounded-xl px-4 text-xs font-bold shadow-xs transition-opacity hover:opacity-95"
              style={{
                backgroundColor: 'var(--md-sys-color-primary)',
                color: 'var(--md-sys-color-on-primary)',
              }}
            >
              View all notifications
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const SwipeableNotifBarCard: React.FC<{
  item: NotificationItem;
  timestampText: string;
  onRemove: () => void;
  onArchive: () => void;
  onMarkRead: () => void;
  onOpenAction: () => void;
}> = ({ item, timestampText, onRemove, onArchive, onMarkRead, onOpenAction }) => {
  const [dragDir, setDragDir] = useState<'none' | 'left' | 'right'>('none');

  const actorLabel =
    item.actor ||
    (item.category === 'Updates'
      ? 'CHVerse Releases'
      : item.category === 'Airdrop'
        ? 'CHV-Track'
        : 'CHV-Core');
  const targetLabel = item.targetName || item.title;

  const renderLeadingAvatar = () => {
    if (item.actionTarget === 'updates' || item.actionType === 'update') {
      return (
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-xs"
          style={{
            backgroundColor: 'var(--md-sys-color-primary-container)',
            color: 'var(--md-sys-color-on-primary-container)',
          }}
        >
          <Download className="h-4.5 w-4.5" />
        </div>
      );
    }
    if (item.category === 'Airdrop') {
      return (
        <img
          src="/agents/CHV-Track.png"
          alt="CHV-Track"
          decoding="async"
          className="h-10 w-10 shrink-0 rounded-full object-cover shadow-xs"
        />
      );
    }
    if (item.actor?.includes('Core')) {
      return (
        <img
          src="/agents/CHV-Core.png"
          alt="CHV-Core"
          decoding="async"
          className="h-10 w-10 shrink-0 rounded-full object-cover shadow-xs"
        />
      );
    }
    return (
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-secondary-container)',
          color: 'var(--md-sys-color-on-secondary-container)',
        }}
      >
        {item.category === 'System' ? (
          <ShieldCheck className="h-4.5 w-4.5" />
        ) : (
          <Sparkles className="h-4.5 w-4.5" />
        )}
      </div>
    );
  };

  return (
    <div data-no-drawer-swipe="true" className="relative overflow-hidden rounded-[18px]">
      {/* Swipe Reveal Backdrop: Right = Delete, Left = Archive/Restore */}
      <div
        className={`absolute inset-0 flex items-center justify-between px-4 text-xs font-bold transition-colors ${
          dragDir === 'right'
            ? 'bg-rose-500/20 text-rose-700 dark:bg-rose-500/30 dark:text-rose-200'
            : dragDir === 'left'
              ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]'
              : 'bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface-variant)]'
        }`}
      >
        <span className="flex items-center gap-1.5">
          <Trash2 className="h-4 w-4" />
          <span>Hapus</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span>{item.archived ? 'Pulihkan' : 'Arsipkan'}</span>
          {item.archived ? (
            <ArchiveRestore className="h-4 w-4" />
          ) : (
            <Archive className="h-4 w-4" />
          )}
        </span>
      </div>

      <motion.div
        drag="x"
        dragConstraints={{ left: -135, right: 135 }}
        dragElastic={0.2}
        dragSnapToOrigin
        onDrag={(_e, info) => {
          if (info.offset.x > 18) setDragDir('right');
          else if (info.offset.x < -18) setDragDir('left');
          else setDragDir('none');
        }}
        onDragEnd={(_e, info) => {
          setDragDir('none');
          if (info.offset.x > 78) {
            void triggerLightHaptic();
            onRemove();
          } else if (info.offset.x < -78) {
            void triggerLightHaptic();
            onArchive();
          }
        }}
        className="relative cursor-grab border p-3.5 shadow-xs transition-colors active:cursor-grabbing"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-low)',
          borderColor:
            !item.read && !item.archived
              ? 'color-mix(in srgb, var(--md-sys-color-primary) 40%, var(--md-sys-color-outline-variant))'
              : 'var(--md-sys-color-outline-variant)',
          borderRadius: '18px',
          touchAction: 'pan-y',
        }}
      >
        <div className="flex items-start gap-3">
          {renderLeadingAvatar()}

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 text-xs leading-snug">
                <span className="font-bold text-[var(--md-sys-color-on-surface)]">
                  {actorLabel}
                </span>{' '}
                <span className="text-[var(--md-sys-color-on-surface-variant)]">·</span>{' '}
                <span className="font-semibold text-[var(--md-sys-color-on-surface)]">
                  {targetLabel}
                </span>
              </div>

              {!item.read && !item.archived && (
                <span
                  aria-label="Unread"
                  className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: 'var(--md-sys-color-primary)' }}
                />
              )}
            </div>

            <div className="mt-0.5 font-mono text-[10px] text-[var(--md-sys-color-on-surface-variant)]">
              {timestampText}
            </div>

            {/* Nested Inset Message Box matching Image 4 */}
            <div
              className="mt-2.5 rounded-xl border px-3 py-2 text-xs leading-relaxed text-[var(--md-sys-color-on-surface)]"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              {item.message}
            </div>

            {/* Contextual Interactive Action Row */}
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  void triggerLightHaptic();
                  onOpenAction();
                }}
                className="min-h-[32px] cursor-pointer rounded-xl px-3.5 text-[11px] font-bold shadow-xs transition-opacity hover:opacity-95"
                style={{
                  backgroundColor: 'var(--md-sys-color-primary)',
                  color: 'var(--md-sys-color-on-primary)',
                }}
              >
                {item.actionTarget === 'updates' || item.actionType === 'update'
                  ? 'Install Update'
                  : item.actionTarget === 'work'
                    ? 'Buka My Work'
                    : 'Buka'}
              </button>

              {!item.read && !item.archived ? (
                <button
                  type="button"
                  onClick={() => {
                    void triggerLightHaptic();
                    onMarkRead();
                  }}
                  className="min-h-[32px] cursor-pointer rounded-xl border px-3 text-[11px] font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                  }}
                >
                  Tandai Dibaca
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    void triggerLightHaptic();
                    onArchive();
                  }}
                  className="min-h-[32px] cursor-pointer rounded-xl border px-3 text-[11px] font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                  }}
                >
                  {item.archived ? 'Pulihkan' : 'Arsipkan'}
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
