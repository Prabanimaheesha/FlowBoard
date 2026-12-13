import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Bug,
  CheckSquare,
  FlaskConical,
  GripVertical,
  Sparkles,
} from 'lucide-react';
import { IssueType, TaskItem } from '../types/flowboard';
import { getInitials } from '../utils/metrics';
import {
  ISSUE_TYPE_STYLES,
  PRIORITY_STYLES,
  getAvatarTone,
} from '../utils/styles';

interface TaskCardProps {
  task: TaskItem;
  onSelect: (task: TaskItem) => void;
  isOverlay?: boolean;
}

function IssueTypeIcon({ type }: { type: IssueType }) {
  if (type === 'Bug') return <Bug className="h-3 w-3" />;
  if (type === 'QA Test') return <FlaskConical className="h-3 w-3" />;
  return <Sparkles className="h-3 w-3" />;
}

export function TaskCard({ task, onSelect, isOverlay = false }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    disabled: isOverlay,
  });

  const style: React.CSSProperties = isOverlay
    ? {}
    : {
        transform: CSS.Transform.toString(transform),
        transition,
      };

  const typeStyle = ISSUE_TYPE_STYLES[task.type];
  const priorityStyle = PRIORITY_STYLES[task.priority];
  const completedAc = task.acceptanceCriteria.filter((c) => c.completed).length;
  const totalAc = task.acceptanceCriteria.length;
  const allAcDone = totalAc > 0 && completedAc === totalAc;
  const initials = getInitials(task.assignee);
  const avatarTone = getAvatarTone(task.assignee || 'Unassigned');

  return (
    <article
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      {...(isOverlay ? {} : attributes)}
      {...(isOverlay ? {} : listeners)}
      onClick={() => {
        if (!isDragging) {
          onSelect(task);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(task);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`${task.id}: ${task.title}`}
      className={`group relative cursor-grab rounded-xl border p-3.5 text-left transition-all active:cursor-grabbing ${
        isDragging
          ? 'opacity-35 border-indigo-500/50 bg-slate-100 dark:bg-[#181B23]'
          : isOverlay
          ? 'rotate-1 scale-[1.02] border-indigo-500/60 bg-white shadow-xl shadow-black/20 dark:bg-[#1C202A] dark:shadow-black/50'
          : 'border-slate-200 bg-white shadow-xs hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-[#262A36] dark:bg-[#181B23] dark:hover:border-slate-600/80 dark:hover:bg-[#1C202A]'
      }`}
    >
      {/* Top Row: ID + Type Badge + Priority */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {task.id}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${typeStyle.badgeClass}`}
          >
            <IssueTypeIcon type={task.type} />
            <span>{task.type}</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${priorityStyle.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dotClass}`} />
            {task.priority}
          </span>
          <GripVertical className="h-3.5 w-3.5 text-slate-300 opacity-0 transition group-hover:opacity-100 dark:text-slate-600" />
        </div>
      </div>

      {/* Title */}
      <h3 className="mt-2.5 line-clamp-2 text-[13px] font-medium leading-snug text-slate-900 dark:text-slate-100">
        {task.title}
      </h3>

      {/* Bottom Metadata Row */}
      <div className="mt-3 flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2">
          {/* Story Points Pill */}
          <span
            title={`${task.storyPoints} Story Points`}
            className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:border-[#262A36] dark:bg-[#0F1117] dark:text-slate-300"
          >
            {task.storyPoints} pt{task.storyPoints === 1 ? '' : 's'}
          </span>

          {/* Acceptance Criteria Counter */}
          {totalAc > 0 && (
            <span
              title={`${completedAc} of ${totalAc} acceptance criteria verified`}
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[11px] ${
                allAcDone
                  ? 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <CheckSquare className="h-3 w-3" />
              <span>
                {completedAc}/{totalAc}
              </span>
            </span>
          )}
        </div>

        {/* Assignee Avatar Initials */}
        <div
          title={task.assignee || 'Unassigned'}
          className={`flex h-6 w-6 items-center justify-center rounded-full border font-mono text-[10px] font-semibold ${avatarTone}`}
        >
          {initials}
        </div>
      </div>
    </article>
  );
}
