import React, { useMemo, useState } from 'react';
import {
  BellRing,
  Check,
  CheckCircle2,
  ExternalLink,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  formatShortAddress,
  formatUtcTimestamp,
  ProactiveReminder,
  WorkEntry,
  WorkStatus,
} from '../data/chverseData';
import { useDeviceProfile } from '../lib/useDeviceProfile';
import { ProjectAvatar } from './ProjectAvatar';

interface MyWorkViewProps {
  walletAddress: string;
  works: WorkEntry[];
  reminders: ProactiveReminder[];
  onToggleTask: (workId: string, taskId: string) => Promise<void>;
  onUpdateWork: (
    workId: string,
    patch: { status?: WorkStatus; notes?: string; txHash?: string; newTaskTitle?: string },
  ) => Promise<void>;
  onDeleteWork: (workId: string) => Promise<void>;
  onMarkReminderRead: (reminderId: string) => Promise<void>;
  onInspectUrl: (url: string, label: string) => void;
  onGoToHome: () => void;
}

type WorkTabFilter = 'All' | 'Farming' | 'Snapshot' | 'Claimable' | 'Reminders';

const FILTER_TABS: WorkTabFilter[] = ['All', 'Farming', 'Snapshot', 'Claimable', 'Reminders'];
const STATUS_SELECT_OPTIONS: WorkStatus[] = ['Researching', 'Farming', 'Snapshot', 'Claimable', 'Closed'];

export const MyWorkView: React.FC<MyWorkViewProps> = ({
  walletAddress,
  works,
  reminders,
  onToggleTask,
  onUpdateWork,
  onDeleteWork,
  onMarkReminderRead,
  onInspectUrl,
  onGoToHome,
}) => {
  const device = useDeviceProfile();
  const [activeFilter, setActiveFilter] = useState<WorkTabFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [newTaskInputs, setNewTaskInputs] = useState<Record<string, string>>({});
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState('');
  const [draftTxHash, setDraftTxHash] = useState('');

  const unreadReminders = useMemo(
    () => reminders.filter((r) => !r.isRead),
    [reminders],
  );

  const filteredReminders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return reminders;
    return reminders.filter(
      (r) =>
        r.airdropName.toLowerCase().includes(q) ||
        r.message.toLowerCase().includes(q) ||
        r.reminderType.toLowerCase().includes(q),
    );
  }, [reminders, searchQuery]);

  const filteredWorks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return works.filter((w) => {
      const matchesTab = activeFilter === 'All' || w.status === activeFilter;
      const matchesQuery =
        !q ||
        w.airdropName.toLowerCase().includes(q) ||
        w.chain.toLowerCase().includes(q) ||
        w.notes.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [works, activeFilter, searchQuery]);

  const totalXpEarned = useMemo(
    () =>
      works.reduce(
        (sum, w) =>
          sum + w.tasks.filter((t) => t.completed).reduce((tSum, t) => tSum + t.xp, 0),
        0,
      ),
    [works],
  );

  return (
    <div className="space-y-4">
      {/* Header Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
            Synced Wallet · <span className="font-mono font-semibold">{formatShortAddress(walletAddress)}</span>
          </div>
          <h1 className="font-display mt-0.5 text-2xl font-bold tracking-tight">
            My Work
          </h1>
        </div>
        <div className="flex items-center gap-5 text-right">
          <div>
            <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">Proyek</div>
            <div className="font-mono text-lg font-bold tabular-nums">{works.length}</div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">Task XP</div>
            <div className="font-mono text-lg font-bold tabular-nums text-[var(--md-sys-color-primary)]">
              {totalXpEarned}
            </div>
          </div>
        </div>
      </div>

      {/* Prominent Search Bar at Top */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--md-sys-color-on-surface-variant)]" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari proyek My Work, jaringan, atau pengingat CHV-Track..."
          className="min-h-[48px] w-full rounded-full border pl-11 pr-4 text-sm shadow-xs"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        />
      </div>

      {/* Interactive Filter Tabs (All, Farming, Snapshot, Claimable, Reminders) */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {FILTER_TABS.map((tab) => {
          const active = activeFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveFilter(tab)}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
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
              <span>{tab}</span>
              {tab === 'Reminders' && unreadReminders.length > 0 && (
                <span className="font-mono text-[10px] font-bold tabular-nums">
                  ({unreadReminders.length})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Proactive CHV-Track Reminders Section (Always shown at top of Reminders tab, compact summary on All) */}
      {(activeFilter === 'Reminders' || activeFilter === 'All') && (
        <section
          className="border p-4 shadow-xs sm:p-5"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: 'var(--md-shape-card)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BellRing className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
              <h2 className="font-display text-sm font-bold sm:text-base">
                Proactive Reminders (CHV-Track)
              </h2>
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums text-[var(--md-sys-color-primary)]">
              {unreadReminders.length} aktif
            </span>
          </div>

          {filteredReminders.length === 0 ? (
            <p className="mt-2 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              Belum ada pengingat. Tambahkan airdrop dari Home atau CHVAi untuk memantau check-in harian dan snapshot otomatis.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {(activeFilter === 'Reminders' ? filteredReminders : filteredReminders.slice(0, 3)).map((rem) => (
                <div
                  key={rem.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-xs"
                  style={{
                    backgroundColor: rem.isRead
                      ? 'var(--md-sys-color-surface-container-low)'
                      : 'color-mix(in srgb, var(--md-sys-color-primary) 9%, var(--md-sys-color-surface-container-lowest))',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">
                      {rem.airdropName} ·{' '}
                      <span className="font-mono text-[10px] uppercase text-[var(--md-sys-color-primary)]">
                        {rem.reminderType}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[var(--md-sys-color-on-surface-variant)]">
                      {rem.message}
                    </p>
                  </div>
                  {!rem.isRead && (
                    <button
                      type="button"
                      onClick={() => void onMarkReminderRead(rem.id)}
                      className="min-h-[36px] shrink-0 rounded-full border px-3 text-[11px] font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                      style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                    >
                      Selesai
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Horizontal Task Progress Cards (Hidden only if user picks dedicated Reminders tab) */}
      {activeFilter !== 'Reminders' && (
        <>
          {filteredWorks.length === 0 ? (
            <div
              className="border p-8 text-center shadow-xs"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
                borderRadius: 'var(--md-shape-card)',
              }}
            >
              <p className="font-display text-base font-bold">
                {searchQuery.trim()
                  ? 'Tidak ada proyek yang cocok dengan pencarian'
                  : 'Daftar My Work masih kosong'}
              </p>
              <p className="mx-auto mt-1 max-w-sm text-xs text-[var(--md-sys-color-on-surface-variant)]">
                Mulai kerjakan airdrop dari Home atau CHVAi Manual Audit. Progres otomatis tersimpan ke alamat wallet ini.
              </p>
              <button
                type="button"
                onClick={onGoToHome}
                className="mt-4 inline-flex min-h-[42px] items-center rounded-full px-5 text-xs font-bold shadow-xs"
                style={{
                  backgroundColor: 'var(--md-sys-color-primary)',
                  color: 'var(--md-sys-color-on-primary)',
                }}
              >
                Jelajahi Curated Drops
              </button>
            </div>
          ) : (
            <div className={device.gridColumns >= 2 && !device.isCompact ? 'grid grid-cols-2 gap-4' : 'space-y-4'}>
              {filteredWorks.map((work) => {
                const doneCount = work.tasks.filter((t) => t.completed).length;
                const totalCount = work.tasks.length;
                const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
                const actionUrl = work.effectiveActionUrl || work.devReferralUrl || work.websiteUrl;
                const isEditingNotes = editingNotesId === work.id;

                return (
                  <article
                    key={work.id}
                    className="border p-4 shadow-xs sm:p-5"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                      borderRadius: 'var(--md-shape-card)',
                    }}
                  >
                    {/* Clean Horizontal Header Card */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <ProjectAvatar projectId={work.airdropId} name={work.airdropName} size="md" />
                        <div className="min-w-0">
                          <h3 className="font-display truncate text-base font-bold sm:text-lg">
                            {work.airdropName}
                          </h3>
                          <div className="mt-0.5 truncate text-xs text-[var(--md-sys-color-on-surface-variant)]">
                            {work.category} · {work.chain} ·{' '}
                            <span className="font-mono">{formatUtcTimestamp(work.lastInteractionAtUtc)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Ubah status ${work.airdropName}`}
                          value={work.status}
                          onChange={(e) =>
                            void onUpdateWork(work.id, { status: e.target.value as WorkStatus })
                          }
                          className="min-h-[40px] rounded-full border px-3 text-xs font-semibold"
                          style={{
                            backgroundColor: 'var(--md-sys-color-surface-container-low)',
                            borderColor: 'var(--md-sys-color-outline-variant)',
                          }}
                        >
                          {STATUS_SELECT_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => onInspectUrl(actionUrl, work.airdropName)}
                          aria-label={`Buka portal ${work.airdropName}`}
                          className="flex h-[40px] w-[40px] items-center justify-center rounded-full border"
                          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => void onDeleteWork(work.id)}
                          aria-label={`Hapus ${work.airdropName}`}
                          className="flex h-[40px] w-[40px] items-center justify-center rounded-full border text-rose-600 hover:bg-rose-500/10 dark:text-rose-300"
                          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Horizontal Task Completion Progress */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[var(--md-sys-color-on-surface-variant)]">
                          Progres ({doneCount}/{totalCount} task)
                        </span>
                        <span className="font-mono font-bold tabular-nums text-[var(--md-sys-color-primary)]">
                          {pct}%
                        </span>
                      </div>
                      <div
                        className="mt-1.5 h-2 w-full overflow-hidden rounded-full"
                        style={{ backgroundColor: 'var(--md-sys-color-surface-container-high)' }}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: 'var(--md-sys-color-primary)',
                          }}
                        />
                      </div>
                    </div>

                    {/* Checklist Tasks */}
                    <div className="mt-4 space-y-2">
                      {work.tasks.map((task) => (
                        <div
                          key={task.id}
                          className="rounded-2xl border px-3.5 py-2.5 text-xs transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                          style={{
                            backgroundColor: 'var(--md-sys-color-surface-container-low)',
                            borderColor: 'var(--md-sys-color-outline-variant)',
                          }}
                        >
                          <div className="flex items-start justify-between gap-2.5">
                            <button
                              type="button"
                              onClick={() => void onToggleTask(work.id, task.id)}
                              className="flex min-h-[28px] flex-1 cursor-pointer items-start gap-2.5 text-left"
                            >
                              <span
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                                  task.completed
                                    ? 'border-transparent bg-emerald-600 text-white'
                                    : ''
                                }`}
                                style={
                                  task.completed
                                    ? undefined
                                    : { borderColor: 'var(--md-sys-color-outline)' }
                                }
                              >
                                {task.completed && <Check className="h-3.5 w-3.5" />}
                              </span>
                              <span
                                className={`leading-snug ${
                                  task.completed ? 'line-through opacity-60' : 'font-semibold'
                                }`}
                              >
                                {task.title}
                              </span>
                            </button>

                            <span className="shrink-0 pt-0.5 font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                              {task.frequency} · +{task.xp} XP
                            </span>
                          </div>

                          {(task.description || task.actionUrl) && (
                            <div className="mt-1.5 pl-7">
                              {task.description && (
                                <p
                                  className={`text-[11px] leading-relaxed text-[var(--md-sys-color-on-surface-variant)] ${
                                    task.completed ? 'opacity-60' : ''
                                  }`}
                                >
                                  {task.description}
                                </p>
                              )}
                              {task.actionUrl && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onInspectUrl(
                                      task.actionUrl!,
                                      `${work.airdropName} · ${task.title}`,
                                    )
                                  }
                                  className="mt-1.5 inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                                  style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                                >
                                  <span>Buka Langkah</span>
                                  <ExternalLink className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Add Custom Sub-Task */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const title = (newTaskInputs[work.id] ?? '').trim();
                        if (!title) return;
                        void onUpdateWork(work.id, { newTaskTitle: title });
                        setNewTaskInputs((prev) => ({ ...prev, [work.id]: '' }));
                      }}
                      className="mt-3 flex gap-2"
                    >
                      <input
                        type="text"
                        value={newTaskInputs[work.id] ?? ''}
                        onChange={(e) =>
                          setNewTaskInputs((prev) => ({ ...prev, [work.id]: e.target.value }))
                        }
                        placeholder="Tambah sub-task manual..."
                        className="min-h-[42px] min-w-0 flex-1 rounded-full border px-3.5 text-xs"
                        style={{
                          backgroundColor: 'var(--md-sys-color-surface-container-low)',
                          borderColor: 'var(--md-sys-color-outline-variant)',
                        }}
                      />
                      <button
                        type="submit"
                        className="inline-flex min-h-[42px] shrink-0 items-center gap-1 rounded-full border px-3.5 text-xs font-semibold"
                        style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Task</span>
                      </button>
                    </form>

                    {/* Notes & TX Hash */}
                    <div
                      className="mt-4 border-t pt-3 text-xs"
                      style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                    >
                      {isEditingNotes ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={draftNotes}
                            onChange={(e) => setDraftNotes(e.target.value)}
                            placeholder="Catatan strategi / progres airdrop..."
                            className="min-h-[40px] w-full rounded-xl border px-3 text-xs"
                            style={{
                              backgroundColor: 'var(--md-sys-color-surface-container-low)',
                              borderColor: 'var(--md-sys-color-outline-variant)',
                            }}
                          />
                          <input
                            type="text"
                            value={draftTxHash}
                            onChange={(e) => setDraftTxHash(e.target.value)}
                            placeholder="TX Hash bukti opsional (0x...)"
                            className="min-h-[40px] w-full rounded-xl border px-3 font-mono text-xs"
                            style={{
                              backgroundColor: 'var(--md-sys-color-surface-container-low)',
                              borderColor: 'var(--md-sys-color-outline-variant)',
                            }}
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingNotesId(null)}
                              className="min-h-[36px] rounded-full border px-3 text-xs font-semibold"
                              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                            >
                              Batal
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                void onUpdateWork(work.id, {
                                  notes: draftNotes,
                                  txHash: draftTxHash,
                                });
                                setEditingNotesId(null);
                              }}
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-full px-4 text-xs font-bold"
                              style={{
                                backgroundColor: 'var(--md-sys-color-primary)',
                                color: 'var(--md-sys-color-on-primary)',
                              }}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Simpan</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0 text-[var(--md-sys-color-on-surface-variant)]">
                            <div>{work.notes || 'Belum ada catatan.'}</div>
                            {work.txHash && (
                              <div className="mt-0.5 truncate font-mono text-[11px]">
                                TX: {work.txHash}
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setDraftNotes(work.notes);
                              setDraftTxHash(work.txHash);
                              setEditingNotesId(work.id);
                            }}
                            className="min-h-[36px] shrink-0 rounded-full border px-3 text-[11px] font-semibold"
                            style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                          >
                            Edit Catatan / TX
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
