import React, { useMemo, useState } from 'react';
import { Award, Check, Gem, Pencil, Plus, Trash2 } from 'lucide-react';
import { AirdropProject, TaskItem } from '../data/chverseData';

interface TasksViewProps {
  tasks: TaskItem[];
  projects: AirdropProject[];
  onToggleTask: (taskId: string) => void;
  onCreateTask: (projectId: string, projectName: string, title: string, xp: number) => void;
  onEditTask: (taskId: string, newTitle: string) => void;
  onDeleteTask: (taskId: string) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  projects,
  onToggleTask,
  onCreateTask,
  onEditTask,
  onDeleteTask,
}) => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'done'>('all');
  const [newTitle, setNewTitle] = useState('');
  const [newProjectId, setNewProjectId] = useState(projects[0]?.id ?? 'nova-network');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const earnedXp = tasks.filter((t) => t.completed).reduce((acc, t) => acc + t.xp, 0);

  const visibleTasks = useMemo(() => {
    if (filter === 'pending') return tasks.filter((t) => !t.completed);
    if (filter === 'done') return tasks.filter((t) => t.completed);
    return tasks;
  }, [filter, tasks]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    const proj = projects.find((p) => p.id === newProjectId);
    onCreateTask(newProjectId, proj?.name ?? 'Custom Project', title, 20);
    setNewTitle('');
  };

  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (completionPct / 100) * circumference;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">My Tasks</h1>
          <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
            Editable personal research checklist. Completion is logged manually without auto-farming.
          </p>
        </div>

        <div
          className="inline-flex rounded-full border p-1 shadow-xs"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          {(['all', 'pending', 'done'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className="min-h-[36px] rounded-full px-4 py-1 text-xs font-semibold capitalize transition-colors"
              style={{
                backgroundColor: filter === f ? 'var(--md-sys-color-primary)' : 'transparent',
                color:
                  filter === f
                    ? 'var(--md-sys-color-on-primary)'
                    : 'var(--md-sys-color-on-surface-variant)',
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Circular Mint Progress Ring Card matching Attachment 1 */}
      <section
        className="flex flex-wrap items-center justify-between gap-4 border p-5 shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <div className="flex flex-1 items-center gap-4">
          <svg width="72" height="72" viewBox="0 0 72 72" className="shrink-0" aria-hidden="true">
            <circle
              cx="36"
              cy="36"
              r={radius}
              fill="none"
              stroke="var(--md-sys-color-surface-container-high)"
              strokeWidth="6.5"
            />
            <circle
              cx="36"
              cy="36"
              r={radius}
              fill="none"
              stroke="#10B981"
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
              transform="rotate(-90 36 36)"
              style={{ transition: 'stroke-dashoffset 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
            <text
              x="36"
              y="40"
              textAnchor="middle"
              className="fill-current font-mono text-xs font-bold"
            >
              {completionPct}%
            </text>
          </svg>
          <div className="min-w-0 flex-1">
            <div className="font-display text-base font-bold">Complete Your Tasks</div>
            <div className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)] tabular-nums">
              {completedCount} of {totalCount} tasks
            </div>
            <div className="mt-2.5 h-2 w-full max-w-xs overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-200"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Add Custom Task Form */}
      <form
        onSubmit={handleAdd}
        className="flex flex-col gap-3 border p-4 shadow-xs sm:flex-row"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <select
          value={newProjectId}
          onChange={(e) => setNewProjectId(e.target.value)}
          aria-label="Select project for new task"
          className="min-h-[44px] rounded-full border px-4 text-xs font-semibold outline-none"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add a custom checklist item..."
          aria-label="New task title"
          className="min-h-[44px] flex-1 rounded-full border px-4 text-sm outline-none focus:ring-2"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        />

        <button
          type="submit"
          disabled={!newTitle.trim()}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold text-white shadow-xs transition-opacity disabled:opacity-45"
          style={{ background: 'linear-gradient(90deg, #00B8D9 0%, #2563EB 100%)' }}
        >
          <Plus className="h-4 w-4" />
          <span>Add Task</span>
        </button>
      </form>

      {/* Task List Cards */}
      <section className="space-y-2.5">
        <h2 className="font-display text-base font-bold">Task List</h2>

        {visibleTasks.length === 0 ? (
          <div
            className="border p-8 text-center text-xs text-[var(--md-sys-color-on-surface-variant)]"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            No tasks match this filter yet. Add a task above or switch filters.
          </div>
        ) : (
          visibleTasks.map((task) => {
            const isEditing = editingId === task.id;
            return (
              <div
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-3 border px-4 py-3.5 shadow-xs"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                  borderRadius: '18px',
                }}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
                    className="-ml-1.5 flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full transition-transform active:scale-90"
                  >
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-full border transition-colors"
                      style={{
                        backgroundColor: task.completed ? '#10B981' : 'transparent',
                        borderColor: task.completed ? '#10B981' : 'var(--md-sys-color-outline)',
                        color: '#ffffff',
                      }}
                    >
                      {task.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </span>
                  </button>

                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (editingTitle.trim()) {
                            onEditTask(task.id, editingTitle.trim());
                          }
                          setEditingId(null);
                        }}
                        className="flex flex-wrap gap-2"
                      >
                        <input
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          className="min-h-[38px] min-w-0 flex-1 rounded-full border px-3 text-sm outline-none"
                          style={{ borderColor: 'var(--md-sys-color-primary)' }}
                          autoFocus
                        />
                        <button
                          type="submit"
                          className="min-h-[38px] rounded-full px-4 text-xs font-semibold text-white"
                          style={{ backgroundColor: 'var(--md-sys-color-primary)' }}
                        >
                          Save
                        </button>
                      </form>
                    ) : (
                      <>
                        <div
                          className={`break-words text-sm leading-snug font-medium ${
                            task.completed
                              ? 'text-[var(--md-sys-color-on-surface-variant)] line-through'
                              : ''
                          }`}
                        >
                          {task.title}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                          {task.projectName} · {task.dueLabel}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {!isEditing && (
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-xs font-bold tabular-nums text-[var(--md-sys-color-primary)]">
                      +{task.xp} XP
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(task.id);
                        setEditingTitle(task.title);
                      }}
                      aria-label={`Edit task ${task.title}`}
                      className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      aria-label={`Delete task ${task.title}`}
                      className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>

      {/* Soft Mint "Great Job!" Card + Total Rewards Footer matching Attachment 1 */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-12">
        <div
          className="flex items-center gap-3.5 border p-4 sm:col-span-7"
          style={{
            backgroundColor: 'var(--md-sys-color-secondary-container)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: '20px',
            color: 'var(--md-sys-color-on-secondary-container)',
          }}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xs">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-sm font-bold">Great Job!</div>
            <div className="text-xs tabular-nums opacity-90">
              You earned +{earnedXp} XP from completed checklist tasks
            </div>
          </div>
        </div>

        <div
          className="flex items-center justify-between border px-5 py-4 shadow-xs sm:col-span-5"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: '20px',
          }}
        >
          <span className="text-sm font-semibold">Total Rewards</span>
          <span className="flex items-center gap-1.5 font-mono text-base font-bold tabular-nums text-[var(--md-sys-color-primary)]">
            <Gem className="h-4 w-4" />
            <span>{earnedXp} XP</span>
          </span>
        </div>
      </section>
    </div>
  );
};
