import {
  ColumnStatus,
  FilterState,
  IssueType,
  Priority,
  TaskItem,
  WORKFLOW_COLUMNS,
} from '../types/flowboard';

export interface SprintMetrics {
  totalTasks: number;
  totalPoints: number;
  completedPoints: number;
  completionPercentage: number;
  activeBugsCount: number;
  criticalOpenBugsCount: number;
  qaReviewCount: number;
  qaReviewPoints: number;
  statusBreakdown: Array<{
    status: ColumnStatus;
    label: string;
    count: number;
    points: number;
  }>;
  priorityTypeBreakdown: Array<{
    priority: Priority;
    Feature: number;
    Bug: number;
    'QA Test': number;
    total: number;
  }>;
}

const PRIORITY_ORDER: Priority[] = ['Critical', 'High', 'Medium', 'Low'];

/**
 * Computes real-time sprint velocity, bug triage counts, and chart distributions.
 */
export function calculateSprintMetrics(tasks: TaskItem[]): SprintMetrics {
  let totalPoints = 0;
  let completedPoints = 0;
  let activeBugsCount = 0;
  let criticalOpenBugsCount = 0;
  let qaReviewCount = 0;
  let qaReviewPoints = 0;

  const statusMap = new Map<ColumnStatus, { count: number; points: number }>();
  for (const col of WORKFLOW_COLUMNS) {
    statusMap.set(col.id, { count: 0, points: 0 });
  }

  const priorityTypeMap = new Map<
    Priority,
    Record<IssueType, number>
  >();
  for (const priority of PRIORITY_ORDER) {
    priorityTypeMap.set(priority, { Feature: 0, Bug: 0, 'QA Test': 0 });
  }

  for (const task of tasks) {
    totalPoints += task.storyPoints;
    if (task.status === 'done') {
      completedPoints += task.storyPoints;
    }
    if (task.status === 'qa_review') {
      qaReviewCount += 1;
      qaReviewPoints += task.storyPoints;
    }
    if (task.type === 'Bug' && task.status !== 'done') {
      activeBugsCount += 1;
      if (task.priority === 'Critical') {
        criticalOpenBugsCount += 1;
      }
    }

    const statusEntry = statusMap.get(task.status);
    if (statusEntry) {
      statusEntry.count += 1;
      statusEntry.points += task.storyPoints;
    }

    const priorityEntry = priorityTypeMap.get(task.priority);
    if (priorityEntry) {
      priorityEntry[task.type] += 1;
    }
  }

  const completionPercentage =
    totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0;

  const statusBreakdown = WORKFLOW_COLUMNS.map((col) => {
    const entry = statusMap.get(col.id) ?? { count: 0, points: 0 };
    return {
      status: col.id,
      label: col.title,
      count: entry.count,
      points: entry.points,
    };
  });

  const priorityTypeBreakdown = PRIORITY_ORDER.map((priority) => {
    const counts = priorityTypeMap.get(priority) ?? {
      Feature: 0,
      Bug: 0,
      'QA Test': 0,
    };
    return {
      priority,
      Feature: counts.Feature,
      Bug: counts.Bug,
      'QA Test': counts['QA Test'],
      total: counts.Feature + counts.Bug + counts['QA Test'],
    };
  });

  return {
    totalTasks: tasks.length,
    totalPoints,
    completedPoints,
    completionPercentage,
    activeBugsCount,
    criticalOpenBugsCount,
    qaReviewCount,
    qaReviewPoints,
    statusBreakdown,
    priorityTypeBreakdown,
  };
}

/**
 * Filters tasks by live search query (title, ID, assignee) and quick filter pills.
 */
export function filterTasks(tasks: TaskItem[], filters: FilterState): TaskItem[] {
  const query = filters.search.trim().toLowerCase();

  return tasks.filter((task) => {
    if (filters.bugsOnly && task.type !== 'Bug') {
      return false;
    }
    if (filters.type !== 'All' && task.type !== filters.type) {
      return false;
    }
    if (filters.priority !== 'All' && task.priority !== filters.priority) {
      return false;
    }
    if (query) {
      const matchesTitle = task.title.toLowerCase().includes(query);
      const matchesId = task.id.toLowerCase().includes(query);
      const matchesAssignee = task.assignee.toLowerCase().includes(query);
      if (!matchesTitle && !matchesId && !matchesAssignee) {
        return false;
      }
    }
    return true;
  });
}

/**
 * Returns the next sequential FB-XXX task identifier.
 */
export function generateNextTaskId(tasks: TaskItem[]): string {
  let maxNumber = 100;
  for (const task of tasks) {
    const match = /^FB-(\d+)$/i.exec(task.id.trim());
    if (match) {
      const num = Number.parseInt(match[1], 10);
      if (!Number.isNaN(num) && num > maxNumber) {
        maxNumber = num;
      }
    }
  }
  return `FB-${maxNumber + 1}`;
}

/**
 * Extracts 1-2 uppercase initials from an assignee's display name.
 */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
