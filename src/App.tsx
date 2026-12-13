import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { FilterBar } from './components/FilterBar';
import { KanbanBoard } from './components/KanbanBoard';
import { Navbar } from './components/Navbar';
import { SprintAnalytics } from './components/SprintAnalytics';
import { TaskModal } from './components/TaskModal';
import { createSampleSprintState } from './data/sampleSprint';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  BoardState,
  ColumnStatus,
  FilterState,
  TaskItem,
  ThemeMode,
} from './types/flowboard';
import {
  downloadBoardJson,
  downloadTasksCsv,
  isValidBoardState,
  parseBoardImportJson,
} from './utils/exportImport';
import {
  calculateSprintMetrics,
  filterTasks,
  generateNextTaskId,
} from './utils/metrics';

interface ToastMessage {
  id: number;
  kind: 'success' | 'error';
  text: string;
}

const DEFAULT_FILTERS: FilterState = {
  search: '',
  type: 'All',
  priority: 'All',
  bugsOnly: false,
};

export function App() {
  const [board, setBoard] = useLocalStorage<BoardState>(
    'flowboard:workspace:v1',
    createSampleSprintState,
    isValidBoardState
  );

  const [theme, setTheme] = useLocalStorage<ThemeMode>(
    'flowboard:theme:v1',
    'dark',
    (val): val is ThemeMode => val === 'dark' || val === 'light'
  );

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null);
  const [defaultModalStatus, setDefaultModalStatus] =
    useState<ColumnStatus>('backlog');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((kind: 'success' | 'error', text: string) => {
    setToast({ id: Date.now(), kind, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const openCreateModal = useCallback((status: ColumnStatus = 'backlog') => {
    setModalMode('create');
    setSelectedTask(null);
    setDefaultModalStatus(status);
    setModalOpen(true);
  }, []);

  const openEditModal = useCallback((task: TaskItem) => {
    setModalMode('edit');
    setSelectedTask(task);
    setDefaultModalStatus(task.status);
    setModalOpen(true);
  }, []);

  // Keyboard shortcuts: '/' focuses search, 'c' opens new issue modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName.toLowerCase();
      const isTyping =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable;

      if (isTyping || modalOpen) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key.toLowerCase() === 'c') {
        e.preventDefault();
        openCreateModal('backlog');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen, openCreateModal]);

  const metrics = useMemo(
    () => calculateSprintMetrics(board.tasks),
    [board.tasks]
  );

  const filteredTasks = useMemo(
    () => filterTasks(board.tasks, filters),
    [board.tasks, filters]
  );

  const nextTaskId = useMemo(
    () => generateNextTaskId(board.tasks),
    [board.tasks]
  );

  const handleTasksChange: React.Dispatch<React.SetStateAction<TaskItem[]>> =
    useCallback(
      (updater) => {
        setBoard((prev) => ({
          ...prev,
          tasks:
            typeof updater === 'function' ? updater(prev.tasks) : updater,
        }));
      },
      [setBoard]
    );

  const handleSaveTask = (savedTask: TaskItem) => {
    setBoard((prev) => {
      const exists = prev.tasks.some((t) => t.id === savedTask.id);
      return {
        ...prev,
        tasks: exists
          ? prev.tasks.map((t) => (t.id === savedTask.id ? savedTask : t))
          : [savedTask, ...prev.tasks],
      };
    });
    setModalOpen(false);
    showToast(
      'success',
      modalMode === 'create'
        ? `Created issue ${savedTask.id}`
        : `Updated issue ${savedTask.id}`
    );
  };

  const handleDeleteTask = (taskId: string) => {
    setBoard((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    setModalOpen(false);
    showToast('success', `Deleted issue ${taskId}`);
  };

  const handleLoadSampleSprint = () => {
    setBoard(createSampleSprintState());
    setFilters(DEFAULT_FILTERS);
    showToast('success', 'Loaded realistic sample sprint dataset (14 issues).');
  };

  const handleClearBoard = () => {
    setBoard((prev) => ({
      ...prev,
      tasks: [],
    }));
    setFilters(DEFAULT_FILTERS);
    showToast('success', 'Board cleared. Click "Load Sample Sprint" anytime to restore demo data.');
  };

  const handleExportJson = () => {
    downloadBoardJson(board);
    showToast('success', 'Exported workspace backup to flowboard-backup.json');
  };

  const handleExportCsv = () => {
    downloadTasksCsv(filteredTasks);
    showToast(
      'success',
      `Exported ${filteredTasks.length} issue${filteredTasks.length === 1 ? '' : 's'} to CSV`
    );
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = parseBoardImportJson(text);
      if (!result.ok) {
        showToast('error', result.error);
        return;
      }
      setBoard(result.data);
      setFilters(DEFAULT_FILTERS);
      showToast(
        'success',
        `Imported workspace "${result.data.sprint.name}" (${result.data.tasks.length} issues).`
      );
    };
    reader.onerror = () => {
      showToast('error', 'Failed to read the selected file.');
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 dark:bg-[#0F1117] dark:text-slate-100">
      <Navbar
        sprint={board.sprint}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
        onOpenNewTask={() => openCreateModal('backlog')}
        onLoadSampleSprint={handleLoadSampleSprint}
        onClearBoard={handleClearBoard}
        onExportJson={handleExportJson}
        onExportCsv={handleExportCsv}
        onImportJson={handleImportJson}
        taskCount={board.tasks.length}
      />

      <main className="mx-auto max-w-[1600px] space-y-4 px-4 py-4 sm:px-6 sm:py-5">
        {toast && (
          <div
            role="status"
            className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-medium shadow-sm ${
              toast.kind === 'error'
                ? 'border-red-500/35 bg-red-500/10 text-red-600 dark:text-red-400'
                : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.kind === 'error' ? (
                <AlertCircle className="h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              )}
              <span>{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 opacity-75 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <SprintAnalytics
          metrics={metrics}
          sprint={board.sprint}
          theme={theme}
        />

        <FilterBar
          filters={filters}
          onChange={setFilters}
          totalCount={board.tasks.length}
          filteredCount={filteredTasks.length}
          searchInputRef={searchInputRef}
        />

        <KanbanBoard
          allTasks={board.tasks}
          filteredTasks={filteredTasks}
          onTasksChange={handleTasksChange}
          onSelectTask={openEditModal}
          onAddTaskInColumn={openCreateModal}
        />
      </main>

      <TaskModal
        isOpen={modalOpen}
        mode={modalMode}
        initialTask={selectedTask}
        defaultStatus={defaultModalStatus}
        nextTaskId={nextTaskId}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
      />
    </div>
  );
}

export default App;
