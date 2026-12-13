import {
  BoardState,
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

const VALID_COLUMNS = new Set<ColumnStatus>(WORKFLOW_COLUMNS.map((c) => c.id));
const VALID_TYPES = new Set<IssueType>(ISSUE_TYPES);
const VALID_PRIORITIES = new Set<Priority>(PRIORITIES);
const VALID_POINTS = new Set<StoryPoints>(STORY_POINT_OPTIONS);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidChecklistItem(value: unknown): value is ChecklistItem {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    typeof value.text === 'string' &&
    typeof value.completed === 'boolean'
  );
}

export function isValidTaskItem(value: unknown): value is TaskItem {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    typeof value.title === 'string' &&
    value.title.trim().length > 0 &&
    typeof value.description === 'string' &&
    typeof value.status === 'string' &&
    VALID_COLUMNS.has(value.status as ColumnStatus) &&
    typeof value.type === 'string' &&
    VALID_TYPES.has(value.type as IssueType) &&
    typeof value.priority === 'string' &&
    VALID_PRIORITIES.has(value.priority as Priority) &&
    typeof value.storyPoints === 'number' &&
    VALID_POINTS.has(value.storyPoints as StoryPoints) &&
    typeof value.assignee === 'string' &&
    Array.isArray(value.acceptanceCriteria) &&
    value.acceptanceCriteria.every(isValidChecklistItem) &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

/**
 * Validates that an unknown JSON payload conforms to the FlowBoard BoardState schema.
 */
export function isValidBoardState(value: unknown): value is BoardState {
  if (!isRecord(value)) return false;

  if (!isRecord(value.sprint)) return false;
  if (
    typeof value.sprint.name !== 'string' ||
    typeof value.sprint.goal !== 'string' ||
    typeof value.sprint.startDate !== 'string' ||
    typeof value.sprint.endDate !== 'string'
  ) {
    return false;
  }

  if (!Array.isArray(value.columns) || value.columns.length === 0) {
    return false;
  }
  const hasAllColumns = value.columns.every(
    (col) => typeof col === 'string' && VALID_COLUMNS.has(col as ColumnStatus)
  );
  if (!hasAllColumns) return false;

  if (!Array.isArray(value.tasks)) return false;
  if (!value.tasks.every(isValidTaskItem)) return false;

  return true;
}

export type ParseImportResult =
  | { ok: true; data: BoardState }
  | { ok: false; error: string };

/**
 * Parses and validates an imported JSON workspace backup string.
 */
export function parseBoardImportJson(rawJson: string): ParseImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      error: 'Invalid JSON file. Please upload a valid FlowBoard backup (.json).',
    };
  }

  if (!isValidBoardState(parsed)) {
    return {
      ok: false,
      error:
        'Schema validation failed. Ensure the JSON contains sprint metadata, columns, and valid task objects.',
    };
  }

  return {
    ok: true,
    data: {
      version: typeof parsed.version === 'number' ? parsed.version : 1,
      sprint: parsed.sprint,
      columns: ['backlog', 'in_progress', 'qa_review', 'done'],
      tasks: parsed.tasks,
    },
  };
}

/**
 * Serializes tasks to a clean RFC-4180 CSV report for QA/PM stakeholders.
 */
export function serializeTasksToCsv(tasks: TaskItem[]): string {
  const statusLabels: Record<ColumnStatus, string> = {
    backlog: 'Backlog',
    in_progress: 'In Progress',
    qa_review: 'QA Review',
    done: 'Done',
  };

  const escapeCsvCell = (raw: string | number): string => {
    const str = String(raw);
    const neutralized = /^[=+\-@]/.test(str) ? `'${str}` : str;
    if (/[",\n\r]/.test(neutralized)) {
      return `"${neutralized.replace(/"/g, '""')}"`;
    }
    return neutralized;
  };

  const headers = [
    'Task ID',
    'Title',
    'Type',
    'Status',
    'Priority',
    'Story Points',
    'Assignee',
    'AC Completed',
    'AC Total',
    'Description',
    'Updated At',
  ];

  const rows = tasks.map((task) => {
    const completedAc = task.acceptanceCriteria.filter((item) => item.completed).length;
    const totalAc = task.acceptanceCriteria.length;
    return [
      task.id,
      task.title,
      task.type,
      statusLabels[task.status],
      task.priority,
      task.storyPoints,
      task.assignee || 'Unassigned',
      completedAc,
      totalAc,
      task.description,
      task.updatedAt,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [headers.join(','), ...rows].join('\r\n');
}

function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadBoardJson(state: BoardState): void {
  const json = JSON.stringify(state, null, 2);
  triggerFileDownload(json, 'flowboard-backup.json', 'application/json');
}

export function downloadTasksCsv(tasks: TaskItem[]): void {
  const csv = serializeTasksToCsv(tasks);
  triggerFileDownload(csv, 'flowboard-sprint-report.csv', 'text/csv;charset=utf-8;');
}
