import { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { ColumnStatus, TaskItem, WORKFLOW_COLUMNS } from '../types/flowboard';
import { KanbanColumn } from './KanbanColumn';
import { TaskCard } from './TaskCard';

interface KanbanBoardProps {
  allTasks: TaskItem[];
  filteredTasks: TaskItem[];
  onTasksChange: React.Dispatch<React.SetStateAction<TaskItem[]>>;
  onSelectTask: (task: TaskItem) => void;
  onAddTaskInColumn: (status: ColumnStatus) => void;
}

function resolveTargetColumn(
  overId: string,
  tasks: TaskItem[]
): ColumnStatus | null {
  if (overId.startsWith('column:')) {
    return overId.replace('column:', '') as ColumnStatus;
  }
  const overTask = tasks.find((t) => t.id === overId);
  return overTask ? overTask.status : null;
}

export function KanbanBoard({
  allTasks,
  filteredTasks,
  onTasksChange,
  onSelectTask,
  onAddTaskInColumn,
}: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const activeTask = activeId
    ? allTasks.find((task) => task.id === activeId) ?? null
    : null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeTaskId = String(active.id);
    const overId = String(over.id);
    if (activeTaskId === overId) return;

    onTasksChange((prevTasks) => {
      const activeIndex = prevTasks.findIndex((t) => t.id === activeTaskId);
      if (activeIndex === -1) return prevTasks;

      const dragged = prevTasks[activeIndex];
      const targetColumn = resolveTargetColumn(overId, prevTasks);
      if (!targetColumn || dragged.status === targetColumn) {
        return prevTasks;
      }

      const now = new Date().toISOString();
      const updated = prevTasks.map((t, idx) =>
        idx === activeIndex ? { ...t, status: targetColumn, updatedAt: now } : t
      );

      if (!overId.startsWith('column:')) {
        const overIndex = updated.findIndex((t) => t.id === overId);
        if (overIndex !== -1) {
          return arrayMove(updated, activeIndex, overIndex);
        }
      }

      return updated;
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeTaskId = String(active.id);
    const overId = String(over.id);
    if (activeTaskId === overId) return;

    onTasksChange((prevTasks) => {
      const oldIndex = prevTasks.findIndex((t) => t.id === activeTaskId);
      if (oldIndex === -1) return prevTasks;

      const targetColumn = resolveTargetColumn(overId, prevTasks);
      if (!targetColumn) return prevTasks;

      const now = new Date().toISOString();
      const withStatus = prevTasks.map((t, idx) =>
        idx === oldIndex && t.status !== targetColumn
          ? { ...t, status: targetColumn, updatedAt: now }
          : t
      );

      if (overId.startsWith('column:')) {
        return withStatus;
      }

      const newIndex = withStatus.findIndex((t) => t.id === overId);
      if (newIndex === -1 || oldIndex === newIndex) {
        return withStatus;
      }

      return arrayMove(withStatus, oldIndex, newIndex);
    });
  };

  const handleDragCancel = () => {
    setActiveId(null);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 xl:grid xl:grid-cols-4 xl:overflow-visible">
        {WORKFLOW_COLUMNS.map((column) => {
          const columnTasks = filteredTasks.filter(
            (task) => task.status === column.id
          );
          return (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={columnTasks}
              onSelectTask={onSelectTask}
              onAddTaskInColumn={onAddTaskInColumn}
            />
          );
        })}
      </div>

      <DragOverlay dropAnimation={{ duration: 180, easing: 'ease-out' }}>
        {activeTask ? (
          <TaskCard task={activeTask} onSelect={() => {}} isOverlay />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
