import React, { useMemo, useState } from 'react';
import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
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

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (completionPct / 100) * circumference;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">My Tasks</h1>
          <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
            Editable personal farming & research checklist. Progress is tracked manually without auto-farming.
          </p>
        </div>

        <div
          className="inline-flex rounded-xl border p-1"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          {(['all', 'pending', 'done'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className="min-h-[36px] rounded-lg px-3.5 py-1 text-xs font-semibold capitalize transition-colors"
              style={{
                backgroundColor:
                  filter === f ? 'var(--md-sys-color-surface-container-lowest)' : 'transparent',
                color:
                  filter === f
                    ? 'var(--md-sys-color-primary)'
                    : 'var(--md-sys-color-on-surface-variant)',
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Completion Ring Banner */}
      <section
        className="flex flex-wrap items-center justify-between gap-4 border p-5"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <div className="flex items-center gap-4">
          <svg width="68" height="68" viewBox="0 0 68 68" className="shrink-0" aria-hidden="true">
            <circle
              cx="34"
              cy="34"
              r={radius}
              fill="none"
              stroke="var(--md-sys-color-surface-container-high)"
              strokeWidth="6"
            />
            <circle
              cx="34"
              cy="34"
              r={radius}
              fill="none"
              stroke="var(--md-sys-color-primary)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
              transform="rotate(-90 34 34)"
              style={{ transition: 'stroke-dashoffset 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
            <text
              x="34"
              y="38"
              textAnchor="middle"
              className="fill-current font-mono text-xs font-bold"
            >
              {completionPct}%
            </text>
          </svg>
          <div>
            <div className="font-display text-base font-bold">Checklist Progress</div>
            <div className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)] tabular-nums">
              {completedCount} of {totalCount} tasks completed
            </div>
          </div>
        </div>

        <div className="text-right tabular-nums">
          <div className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Local Task XP</div>
          <div className="font-display text-xl font-bold text-[var(--md-sys-color-primary)]">
            {earnedXp} XP
          </div>
        </div>
      </section>

      {/* Create Task Form */}
      <form
        onSubmit={handleAdd}
        className="flex flex-col gap-3 border p-4 sm:flex-row"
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
          className="min-h-[44px] rounded-xl border px-3 text-xs font-semibold outline-none"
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
          className="min-h-[44px] flex-1 rounded-xl border px-3.5 text-sm outline-none focus:ring-2"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        />

        <button
          type="submit"
          disabled={!newTitle.trim()}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-opacity disabled:opacity-50"
          style={{
            backgroundColor: 'var(--md-sys-color-primary)',
            color: 'var(--md-sys-color-on-primary)',
          }}
        >
          <Plus className="h-4 w-4" />
          <span>Add Task</span>
        </button>
      </form>

      {/* Task List */}
      <section
        className="divide-y border"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        {visibleTasks.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--md-sys-color-on-surface-variant)]">
            No tasks match the selected filter. Add one above or switch filter tabs.
          </div>
        ) : (
          visibleTasks.map((task) => {
            const isEditing = editingId === task.id;
            return (
              <div
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors"
                    style={{
                      backgroundColor: task.completed
                        ? 'var(--md-sys-color-secondary)'
                        : 'transparent',
                      borderColor: task.completed
                        ? 'var(--md-sys-color-secondary)'
                        : 'var(--md-sys-color-outline)',
                      color: '#ffffff',
                    }}
                  >
                    {task.completed && <Check className="h-3.5 w-3.5" />}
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
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          className="min-h-[36px] flex-1 rounded-lg border px-2.5 text-sm outline-none"
                          style={{ borderColor: 'var(--md-sys-color-primary)' }}
                          autoFocus
                        />
                        <button
                          type="submit"
                          className="rounded-lg px-3 text-xs font-semibold"
                          style={{
                            backgroundColor: 'var(--md-sys-color-primary)',
                            color: 'var(--md-sys-color-on-primary)',
                          }}
                        >
                          Save
                        </button>
                      </form>
                    ) : (
                      <>
                        <div
                          className={`truncate text-sm font-medium ${
                            task.completed
                              ? 'line-through text-[var(--md-sys-color-on-surface-variant)]'
                              : ''
                          }`}
                        >
                          {task.title}
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                          <span>{task.projectName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{task.dueLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">+{task.xp} XP</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {!isEditing && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(task.id);
                        setEditingTitle(task.title);
                      }}
                      aria-label={`Edit task ${task.title}`}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[var(--md-sys-color-on-surface-variant)] hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      aria-label={`Delete task ${task.title}`}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-rose-500 hover:bg-rose-500/10"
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
    </div>
  );
};
