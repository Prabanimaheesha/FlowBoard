import { Bug, Search, X } from 'lucide-react';
import { FilterState, ISSUE_TYPES, IssueType, Priority } from '../types/flowboard';

interface FilterBarProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  totalCount: number;
  filteredCount: number;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

const PRIORITY_PILLS: Array<'All' | Priority> = ['All', 'Critical', 'High'];

export function FilterBar({
  filters,
  onChange,
  totalCount,
  filteredCount,
  searchInputRef,
}: FilterBarProps) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.type !== 'All' ||
    filters.priority !== 'All' ||
    filters.bugsOnly;

  const setType = (type: 'All' | IssueType) => {
    onChange({
      ...filters,
      type,
      bugsOnly: type === 'Bug' ? filters.bugsOnly : false,
    });
  };

  const toggleBugsOnly = () => {
    const nextBugsOnly = !filters.bugsOnly;
    onChange({
      ...filters,
      bugsOnly: nextBugsOnly,
      type: nextBugsOnly ? 'Bug' : filters.type === 'Bug' ? 'All' : filters.type,
    });
  };

  const clearAll = () => {
    onChange({
      search: '',
      type: 'All',
      priority: 'All',
      bugsOnly: false,
    });
  };

  return (
    <section
      aria-label="Issue filters"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-xs dark:border-[#262A36] dark:bg-[#181B23]"
    >
      <div className="flex flex-1 flex-wrap items-center gap-2.5">
        {/* Search Input */}
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchInputRef}
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search title, FB-ID, or assignee..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-12 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-[#262A36] dark:bg-[#0F1117] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-500"
          />
          {filters.search ? (
            <button
              type="button"
              onClick={() => onChange({ ...filters, search: '' })}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-400 dark:border-[#262A36] dark:bg-[#181B23] dark:text-slate-500">
              /
            </kbd>
          )}
        </div>

        <div className="hidden h-5 w-px bg-slate-200 dark:bg-[#262A36] md:block" />

        {/* Issue Type Pills */}
        <div className="flex flex-wrap items-center gap-1">
          {(['All', ...ISSUE_TYPES] as const).map((typeOption) => {
            const active = filters.type === typeOption && !filters.bugsOnly;
            const bugActive = typeOption === 'Bug' && (filters.type === 'Bug' || filters.bugsOnly);
            const isSelected = active || bugActive;
            return (
              <button
                key={typeOption}
                type="button"
                onClick={() => setType(typeOption)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  isSelected
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#222633] dark:hover:text-slate-200'
                }`}
              >
                {typeOption}
              </button>
            );
          })}
        </div>

        <div className="hidden h-5 w-px bg-slate-200 dark:bg-[#262A36] md:block" />

        {/* Priority Quick Pills */}
        <div className="flex items-center gap-1">
          <span className="mr-0.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
            Priority:
          </span>
          {PRIORITY_PILLS.map((priorityOption) => {
            const isSelected = filters.priority === priorityOption;
            return (
              <button
                key={priorityOption}
                type="button"
                onClick={() => onChange({ ...filters, priority: priorityOption })}
                className={`rounded-md px-2 py-1 text-xs font-medium transition ${
                  isSelected
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#222633] dark:hover:text-slate-200'
                }`}
              >
                {priorityOption}
              </button>
            );
          })}
        </div>

        {/* Bugs Only QA Triage Toggle */}
        <button
          type="button"
          onClick={toggleBugsOnly}
          aria-pressed={filters.bugsOnly}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition ${
            filters.bugsOnly
              ? 'border-red-500/40 bg-red-500/15 text-red-600 dark:text-red-400'
              : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-red-500/30 hover:text-red-600 dark:border-[#262A36] dark:bg-[#0F1117] dark:text-slate-400 dark:hover:text-red-400'
          }`}
        >
          <Bug className="h-3.5 w-3.5" />
          <span>Bugs Only</span>
        </button>
      </div>

      {/* Match summary & Reset */}
      <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
        <span className="font-mono text-[11px]">
          {filteredCount}/{totalCount} issues
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            Reset
          </button>
        )}
      </div>
    </section>
  );
}
