import { useEffect, useState } from 'react';
import {
  CheckSquare,
  Eye,
  PencilLine,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  ChecklistItem,
  ColumnStatus,
  ISSUE_TYPES,
  IssueType,
  PRIORITIES,
  Priority,
  STORY_POINT_OPTIONS,
  StoryPoints,
  TaskItem,
  WORKFLOW_COLUMNS,
} from '../types/flowboard';

interface TaskModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  initialTask: TaskItem | null;
  defaultStatus: ColumnStatus;
  nextTaskId: string;
  onClose: () => void;
  onSave: (task: TaskItem) => void;
  onDelete?: (taskId: string) => void;
}

/**
 * Renders lightweight markdown-friendly preview (headings, bullet lists, paragraphs).
 */
function SimpleMarkdownPreview({ content }: { content: string }) {
  if (!content.trim()) {
    return (
      <p className="text-xs italic text-slate-400 dark:text-slate-500">
        No description provided.
      </p>
    );
  }

  const lines = content.split('\n');
  return (
    <div className="space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={index} className="h-1" />;
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={index} className="font-semibold text-slate-900 dark:text-slate-100">
              {trimmed.slice(4)}
            </h4>
          );
        }
        if (trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
          return (
            <h3 key={index} className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {trimmed.replace(/^#{1,2}\s+/, '')}
            </h3>
          );
        }
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={index} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              <span>{trimmed.slice(2)}</span>
            </div>
          );
        }
        return <p key={index}>{line}</p>;
      })}
    </div>
  );
}

export function TaskModal({
  isOpen,
  mode,
  initialTask,
  defaultStatus,
  nextTaskId,
  onClose,
  onSave,
  onDelete,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [previewDesc, setPreviewDesc] = useState(false);
  const [status, setStatus] = useState<ColumnStatus>(defaultStatus);
  const [type, setType] = useState<IssueType>('Feature');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [storyPoints, setStoryPoints] = useState<StoryPoints>(3);
  const [assignee, setAssignee] = useState('');
  const [acceptanceCriteria, setAcceptanceCriteria] = useState<ChecklistItem[]>([]);
  const [newCriterionText, setNewCriterionText] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (mode === 'edit' && initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description);
      setStatus(initialTask.status);
      setType(initialTask.type);
      setPriority(initialTask.priority);
      setStoryPoints(initialTask.storyPoints);
      setAssignee(initialTask.assignee);
      setAcceptanceCriteria(initialTask.acceptanceCriteria);
    } else {
      setTitle('');
      setDescription('');
      setStatus(defaultStatus);
      setType('Feature');
      setPriority('Medium');
      setStoryPoints(3);
      setAssignee('');
      setAcceptanceCriteria([]);
    }
    setPreviewDesc(false);
    setNewCriterionText('');
    setConfirmDelete(false);
    setError('');
  }, [isOpen, mode, initialTask, defaultStatus]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const taskId = mode === 'edit' && initialTask ? initialTask.id : nextTaskId;

  const handleAddCriterion = () => {
    const trimmed = newCriterionText.trim();
    if (!trimmed) return;
    setAcceptanceCriteria((prev) => [
      ...prev,
      {
        id: `ac-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: trimmed,
        completed: false,
      },
    ]);
    setNewCriterionText('');
  };

  const handleToggleCriterion = (id: string) => {
    setAcceptanceCriteria((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const handleRemoveCriterion = (id: string) => {
    setAcceptanceCriteria((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Issue title is required.');
      return;
    }

    const now = new Date().toISOString();
    onSave({
      id: taskId,
      title: trimmedTitle,
      description: description.trim(),
      status,
      type,
      priority,
      storyPoints,
      assignee: assignee.trim() || 'Unassigned',
      acceptanceCriteria,
      createdAt: mode === 'edit' && initialTask ? initialTask.createdAt : now,
      updatedAt: now,
    });
  };

  const completedCount = acceptanceCriteria.filter((c) => c.completed).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-[#262A36] dark:bg-[#181B23]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-[#262A36]">
          <div className="flex items-center gap-2.5">
            <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:border-[#262A36] dark:bg-[#0F1117] dark:text-slate-300">
              {taskId}
            </span>
            <h2
              id="task-modal-title"
              className="text-sm font-semibold text-slate-900 dark:text-slate-100"
            >
              {mode === 'create' ? 'Create New Issue' : 'Inspect & Edit Issue'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-[#222633] dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto">
          <div className="space-y-4 p-5">
            {error && (
              <div className="rounded-lg border border-red-500/35 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400">
                {error}
              </div>
            )}

            {/* Title */}
            <div>
              <label
                htmlFor="issue-title"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Title
              </label>
              <input
                id="issue-title"
                type="text"
                autoFocus
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g., Fix race condition on OAuth token refresh"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-[#262A36] dark:bg-[#0F1117] dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="issue-status"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Status
                </label>
                <select
                  id="issue-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ColumnStatus)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-[#262A36] dark:bg-[#0F1117] dark:text-slate-100"
                >
                  {WORKFLOW_COLUMNS.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="issue-type"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Issue Type
                </label>
                <select
                  id="issue-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as IssueType)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-[#262A36] dark:bg-[#0F1117] dark:text-slate-100"
                >
                  {ISSUE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="issue-priority"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Priority
                </label>
                <select
                  id="issue-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-[#262A36] dark:bg-[#0F1117] dark:text-slate-100"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="issue-points"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Story Points
                </label>
                <select
                  id="issue-points"
                  value={storyPoints}
                  onChange={(e) =>
                    setStoryPoints(Number(e.target.value) as StoryPoints)
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 font-mono text-xs font-medium text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-[#262A36] dark:bg-[#0F1117] dark:text-slate-100"
                >
                  {STORY_POINT_OPTIONS.map((pts) => (
                    <option key={pts} value={pts}>
                      {pts} pt{pts === 1 ? '' : 's'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label
                  htmlFor="issue-assignee"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Assignee
                </label>
                <input
                  id="issue-assignee"
                  type="text"
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  placeholder="e.g., Elena Rostova"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-[#262A36] dark:bg-[#0F1117] dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>
            </div>

            {/* Description (Markdown-friendly with Write/Preview) */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="issue-description"
                  className="text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Description (Markdown supported)
                </label>
                <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5 dark:border-[#262A36] dark:bg-[#0F1117]">
                  <button
                    type="button"
                    onClick={() => setPreviewDesc(false)}
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium ${
                      !previewDesc
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-[#181B23] dark:text-slate-100'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <PencilLine className="h-3 w-3" />
                    Write
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDesc(true)}
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium ${
                      previewDesc
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-[#181B23] dark:text-slate-100'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <Eye className="h-3 w-3" />
                    Preview
                  </button>
                </div>
              </div>

              {previewDesc ? (
                <div className="mt-1.5 min-h-[96px] rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-[#262A36] dark:bg-[#0F1117]/70">
                  <SimpleMarkdownPreview content={description} />
                </div>
              ) : (
                <textarea
                  id="issue-description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Reproduction steps, scope notes, or markdown bullet points (- item)..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-[#262A36] dark:bg-[#0F1117] dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              )}
            </div>

            {/* Interactive Acceptance Criteria / QA Checklist */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-[#262A36] dark:bg-[#0F1117]/60">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckSquare className="h-4 w-4 text-emerald-500" />
                  <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Acceptance Criteria &amp; QA Checklist
                  </h3>
                </div>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {completedCount}/{acceptanceCriteria.length} verified
                </span>
              </div>

              <div className="mt-2.5 space-y-1.5">
                {acceptanceCriteria.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    Add verification steps or QA assertions below.
                  </p>
                ) : (
                  acceptanceCriteria.map((item) => (
                    <div
                      key={item.id}
                      className="group flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5 dark:border-[#262A36] dark:bg-[#181B23]"
                    >
                      <label className="flex flex-1 cursor-pointer items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => handleToggleCriterion(item.id)}
                          className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600"
                        />
                        <span
                          className={
                            item.completed
                              ? 'text-slate-400 line-through dark:text-slate-500'
                              : 'text-slate-700 dark:text-slate-200'
                          }
                        >
                          {item.text}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleRemoveCriterion(item.id)}
                        aria-label={`Remove criterion: ${item.text}`}
                        className="rounded p-1 text-slate-400 opacity-70 transition hover:bg-red-500/10 hover:text-red-500 group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  value={newCriterionText}
                  onChange={(e) => setNewCriterionText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCriterion();
                    }
                  }}
                  placeholder="Add acceptance criterion..."
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-[#262A36] dark:bg-[#181B23] dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={handleAddCriterion}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-[#262A36] dark:bg-[#181B23] dark:text-slate-200 dark:hover:bg-[#222633]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-5 py-3 dark:border-[#262A36] dark:bg-[#13161E]">
            <div>
              {mode === 'edit' && onDelete && (
                confirmDelete ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-red-600 dark:text-red-400">
                      Delete {taskId}?
                    </span>
                    <button
                      type="button"
                      onClick={() => onDelete(taskId)}
                      className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-[#222633]"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/8 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-500/15 dark:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Issue
                  </button>
                )
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-[#262A36] dark:bg-[#181B23] dark:text-slate-300 dark:hover:bg-[#222633]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-500"
              >
                {mode === 'create' ? 'Create Issue' : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
