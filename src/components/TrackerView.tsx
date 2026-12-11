import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { TrackerEntry, TrackerStatus } from '../data/chverseData';

interface TrackerViewProps {
  entries: TrackerEntry[];
  onAddEntry: (projectName: string, network: string, notes: string) => void;
  onUpdateEntry: (id: string, patch: Partial<TrackerEntry>) => void;
  onDeleteEntry: (id: string) => void;
}

const STATUS_OPTIONS: TrackerStatus[] = ['Researching', 'Farming', 'Snapshot', 'Claimable', 'Closed'];

export const TrackerView: React.FC<TrackerViewProps> = ({
  entries,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
}) => {
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [nameInput, setNameInput] = useState('');
  const [networkInput, setNetworkInput] = useState('');
  const [notesInput, setNotesInput] = useState('');

  const visibleEntries = useMemo(() => {
    if (filter === 'active') {
      return entries.filter((e) => e.status !== 'Closed' && e.status !== 'Claimable');
    }
    if (filter === 'completed') {
      return entries.filter((e) => e.status === 'Closed' || e.status === 'Claimable');
    }
    return entries;
  }, [entries, filter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    onAddEntry(nameInput.trim(), networkInput.trim() || 'Unknown', notesInput.trim());
    setNameInput('');
    setNetworkInput('');
    setNotesInput('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">My Tracker</h1>
          <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
            Track participation stage, completion percentage, and private research notes locally.
          </p>
        </div>

        <div
          className="inline-flex rounded-xl border p-1"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          {(['all', 'active', 'completed'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className="min-h-[36px] rounded-lg px-3.5 py-1 text-xs font-semibold capitalize transition-colors"
              style={{
                backgroundColor:
                  filter === tab ? 'var(--md-sys-color-surface-container-lowest)' : 'transparent',
                color:
                  filter === tab
                    ? 'var(--md-sys-color-primary)'
                    : 'var(--md-sys-color-on-surface-variant)',
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Add Tracker Entry Form */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-3 border p-4 sm:grid-cols-12"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <input
          type="text"
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          placeholder="Project name..."
          aria-label="Tracked project name"
          className="min-h-[44px] rounded-xl border px-3.5 text-sm outline-none sm:col-span-4"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        />
        <input
          type="text"
          value={networkInput}
          onChange={(e) => setNetworkInput(e.target.value)}
          placeholder="Network (e.g. Base, Arbitrum)"
          aria-label="Project network"
          className="min-h-[44px] rounded-xl border px-3.5 text-sm outline-none sm:col-span-3"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        />
        <input
          type="text"
          value={notesInput}
          onChange={(e) => setNotesInput(e.target.value)}
          placeholder="Research note..."
          aria-label="Research note"
          className="min-h-[44px] rounded-xl border px-3.5 text-sm outline-none sm:col-span-3"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        />
        <button
          type="submit"
          disabled={!nameInput.trim()}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50 sm:col-span-2"
          style={{
            backgroundColor: 'var(--md-sys-color-primary)',
            color: 'var(--md-sys-color-on-primary)',
          }}
        >
          <Plus className="h-4 w-4" />
          <span>Track</span>
        </button>
      </form>

      {/* Tracker Cards */}
      {visibleEntries.length === 0 ? (
        <div
          className="border p-8 text-center text-xs text-[var(--md-sys-color-on-surface-variant)]"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: 'var(--md-shape-card)',
          }}
        >
          No tracked projects in this view yet. Add a project above or from Explore.
        </div>
      ) : (
        <div className="space-y-4">
          {visibleEntries.map((entry) => (
            <div
              key={entry.id}
              className="border p-5"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
                borderRadius: 'var(--md-shape-card)',
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                    <span>{entry.network}</span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.endsInLabel ?? 'Deadline unknown'}</span>
                  </div>
                  <h2 className="font-display mt-1 text-lg font-bold">{entry.projectName}</h2>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={entry.status}
                    onChange={(e) =>
                      onUpdateEntry(entry.id, { status: e.target.value as TrackerStatus })
                    }
                    aria-label={`Status for ${entry.projectName}`}
                    className="min-h-[40px] rounded-xl border px-3 text-xs font-semibold outline-none"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-low)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                    }}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    aria-label={`Remove ${entry.projectName} from tracker`}
                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-[var(--md-sys-color-on-surface-variant)]">
                    Personal Progress
                  </span>
                  <span className="font-mono font-bold text-[var(--md-sys-color-primary)]">
                    {entry.progressPercent}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={entry.progressPercent}
                  onChange={(e) =>
                    onUpdateEntry(entry.id, { progressPercent: Number(e.target.value) })
                  }
                  aria-label={`Progress percentage for ${entry.projectName}`}
                  className="mt-2 w-full accent-[var(--md-sys-color-primary)]"
                />
              </div>

              <input
                type="text"
                value={entry.notes}
                onChange={(e) => onUpdateEntry(entry.id, { notes: e.target.value })}
                placeholder="Add notes..."
                aria-label={`Notes for ${entry.projectName}`}
                className="mt-3 min-h-[40px] w-full rounded-xl border px-3 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-low)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
