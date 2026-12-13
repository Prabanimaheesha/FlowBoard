import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { ColumnDefinition, ColumnStatus, TaskItem } from '../types/flowboard';
import { COLUMN_ACCENT_DOT } from '../utils/styles';
import { TaskCard } from './TaskCard';

interface KanbanColumnProps {
  column: ColumnDefinition;
  tasks: TaskItem[];
  onSelectTask: (task: TaskItem) => void;
  onAddTaskInColumn: (status: ColumnStatus) => void;
}

export function KanbanColumn({
  column,
  tasks,
  onSelectTask,
  onAddTaskInColumn,
}: KanbanColumnProps) {
  const droppableId = `column:${column.id}`;
  const { setNodeRef, isOver } = useDroppable({
    id: droppableId,
  });

  const totalPoints = tasks.reduce((sum, task) => sum + task.storyPoints, 0);

  return (
    <div
      ref={setNodeRef}
      className={`flex min-w-[290px] flex-1 flex-col rounded-xl border transition-colors ${
        isOver
          ? 'border-indigo-500/60 bg-indigo-500/[0.04] dark:border-indigo-500/50 dark:bg-indigo-500/[0.06]'
          : 'border-slate-200 bg-slate-100/70 dark:border-[#262A36] dark:bg-[#13161E]'
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between border-b border-slate-200/80 px-3.5 py-3 dark:border-[#262A36]">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`h-2 w-2 shrink-0 rounded-full ${COLUMN_ACCENT_DOT[column.id]}`} />
          <h3 className="truncate text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            {column.title}
          </h3>
          <span className="rounded-full bg-slate-200/80 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:bg-[#222633] dark:text-slate-300">
            {tasks.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            {totalPoints} pts
          </span>
          <button
            type="button"
            onClick={() => onAddTaskInColumn(column.id)}
            title={`Add issue to ${column.title}`}
            aria-label={`Add issue to ${column.title}`}
            className="rounded-md p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-[#222633] dark:hover:text-slate-200"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Cards Container */}
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-1 flex-col gap-2.5 p-2.5 min-h-[260px]">
          {tasks.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300/80 p-6 text-center dark:border-[#262A36]">
              <p className="text-xs font-medium text-slate-400 dark:text-slate-500">
                No issues in {column.title}
              </p>
              <button
                type="button"
                onClick={() => onAddTaskInColumn(column.id)}
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
              >
                <Plus className="h-3 w-3" />
                Add issue
              </button>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard key={task.id} task={task} onSelect={onSelectTask} />
            ))
          )}
        </div>
      </SortableContext>
    </div>
  );
}
