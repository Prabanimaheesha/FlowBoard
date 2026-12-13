import { useRef, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  Kanban,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { SprintMetadata, ThemeMode } from '../types/flowboard';

interface NavbarProps {
  sprint: SprintMetadata;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenNewTask: () => void;
  onLoadSampleSprint: () => void;
  onClearBoard: () => void;
  onExportJson: () => void;
  onExportCsv: () => void;
  onImportJson: (file: File) => void;
  taskCount: number;
}

export function Navbar({
  sprint,
  theme,
  onToggleTheme,
  onOpenNewTask,
  onLoadSampleSprint,
  onClearBoard,
  onExportJson,
  onExportCsv,
  onImportJson,
  taskCount,
}: NavbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJson(file);
    }
    e.target.value = '';
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-[#262A36] dark:bg-[#0F1117]/90">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand & Active Sprint */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-sm shadow-indigo-500/25">
            <Kanban className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                FlowBoard
              </span>
              <span className="hidden rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-indigo-600 dark:text-indigo-400 sm:inline-flex">
                Sprint QA
              </span>
            </div>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {sprint.name}
            </p>
          </div>
        </div>

        {/* Workspace Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onLoadSampleSprint}
            title="Restore pre-loaded demo sprint"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-[#262A36] dark:bg-[#181B23] dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-[#1E222D]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-indigo-500" />
            <span>Load Sample Sprint</span>
          </button>

          {confirmClear ? (
            <div className="inline-flex items-center gap-1 rounded-lg border border-red-500/35 bg-red-500/10 px-2 py-1 text-xs">
              <span className="font-medium text-red-600 dark:text-red-400">Clear all?</span>
              <button
                type="button"
                onClick={() => {
                  onClearBoard();
                  setConfirmClear(false);
                }}
                className="rounded bg-red-600 px-1.5 py-0.5 font-medium text-white hover:bg-red-700"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded px-1.5 py-0.5 font-medium text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-700/60"
              >
                No
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              disabled={taskCount === 0}
              title="Clear all issues from the board"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-red-500/40 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#262A36] dark:bg-[#181B23] dark:text-slate-400 dark:hover:border-red-500/40 dark:hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Clear Board</span>
            </button>
          )}

          <div className="hidden h-5 w-px bg-slate-200 dark:bg-[#262A36] sm:block" />

          {/* Export / Import Group */}
          <div className="inline-flex items-center overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-[#262A36] dark:bg-[#181B23]">
            <button
              type="button"
              onClick={onExportJson}
              title="Export workspace backup (JSON)"
              className="inline-flex items-center gap-1.5 border-r border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-[#262A36] dark:text-slate-300 dark:hover:bg-[#1E222D]"
            >
              <Download className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <span className="hidden lg:inline">JSON</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Import workspace backup (JSON)"
              className="inline-flex items-center gap-1.5 border-r border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-[#262A36] dark:text-slate-300 dark:hover:bg-[#1E222D]"
            >
              <Upload className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <span className="hidden lg:inline">Import</span>
            </button>
            <button
              type="button"
              onClick={onExportCsv}
              disabled={taskCount === 0}
              title="Export visible tasks to CSV"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:text-slate-300 dark:hover:bg-[#1E222D]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-500" />
              <span className="hidden lg:inline">CSV</span>
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Import JSON workspace"
          />

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-[#262A36] dark:bg-[#181B23] dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-[#1E222D]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-slate-700" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenNewTask}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-500 active:translate-y-px"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Issue</span>
            <kbd className="ml-0.5 hidden rounded border border-indigo-400/40 bg-indigo-500/40 px-1 font-mono text-[10px] font-medium text-indigo-50 sm:inline-block">
              C
            </kbd>
          </button>
        </div>
      </div>
    </header>
  );
}
