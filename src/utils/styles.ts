import { ColumnStatus, IssueType, Priority } from '../types/flowboard';

export const ISSUE_TYPE_STYLES: Record<
  IssueType,
  {
    colorHex: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  Feature: {
    colorHex: '#3B82F6',
    badgeClass:
      'bg-blue-500/12 text-blue-600 border-blue-500/25 dark:bg-blue-500/15 dark:text-blue-400 dark:border-blue-500/30',
    dotClass: 'bg-[#3B82F6]',
  },
  Bug: {
    colorHex: '#EF4444',
    badgeClass:
      'bg-rose-500/12 text-rose-600 border-rose-500/25 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/30',
    dotClass: 'bg-[#EF4444]',
  },
  'QA Test': {
    colorHex: '#10B981',
    badgeClass:
      'bg-emerald-500/12 text-emerald-700 border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30',
    dotClass: 'bg-[#10B981]',
  },
};

export const PRIORITY_STYLES: Record<
  Priority,
  {
    colorHex: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  Critical: {
    colorHex: '#EF4444',
    badgeClass:
      'bg-red-500/12 text-red-600 border-red-500/30 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/30',
    dotClass: 'bg-[#EF4444]',
  },
  High: {
    colorHex: '#F97316',
    badgeClass:
      'bg-orange-500/12 text-orange-600 border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-400 dark:border-orange-500/30',
    dotClass: 'bg-[#F97316]',
  },
  Medium: {
    colorHex: '#EAB308',
    badgeClass:
      'bg-amber-500/12 text-amber-700 border-amber-500/30 dark:bg-yellow-500/15 dark:text-yellow-400 dark:border-yellow-500/30',
    dotClass: 'bg-[#EAB308]',
  },
  Low: {
    colorHex: '#64748B',
    badgeClass:
      'bg-slate-500/12 text-slate-600 border-slate-500/25 dark:bg-slate-500/15 dark:text-slate-400 dark:border-slate-500/30',
    dotClass: 'bg-[#64748B]',
  },
};

export const COLUMN_ACCENT_DOT: Record<ColumnStatus, string> = {
  backlog: 'bg-slate-400 dark:bg-slate-500',
  in_progress: 'bg-blue-500',
  qa_review: 'bg-amber-500',
  done: 'bg-emerald-500',
};

const AVATAR_TONES = [
  'bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border-indigo-500/30',
  'bg-sky-500/20 text-sky-600 dark:text-sky-300 border-sky-500/30',
  'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  'bg-violet-500/20 text-violet-600 dark:text-violet-300 border-violet-500/30',
  'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30',
  'bg-rose-500/20 text-rose-600 dark:text-rose-300 border-rose-500/30',
];

export function getAvatarTone(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % AVATAR_TONES.length;
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}
