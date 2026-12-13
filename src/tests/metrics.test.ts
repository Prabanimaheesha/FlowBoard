import { describe, expect, it } from 'vitest';
import { createSampleSprintState } from '../data/sampleSprint';
import { FilterState, TaskItem } from '../types/flowboard';
import {
  isValidBoardState,
  parseBoardImportJson,
  serializeTasksToCsv,
} from '../utils/exportImport';
import {
  calculateSprintMetrics,
  filterTasks,
  generateNextTaskId,
  getInitials,
} from '../utils/metrics';

const SAMPLE_TASKS: TaskItem[] = [
  {
    id: 'FB-101',
    title: 'OAuth2 PKCE refresh rotation',
    description: 'Token family revocation',
    status: 'done',
    type: 'Feature',
    priority: 'Critical',
    storyPoints: 8,
    assignee: 'Elena Rostova',
    acceptanceCriteria: [
      { id: '1', text: 'Rotates token', completed: true },
    ],
    createdAt: '2026-12-07T09:00:00.000Z',
    updatedAt: '2026-12-10T10:00:00.000Z',
  },
  {
    id: 'FB-102',
    title: 'Checkout race condition on slow 3G',
    description: 'Double payment intent',
    status: 'in_progress',
    type: 'Bug',
    priority: 'Critical',
    storyPoints: 5,
    assignee: 'Devon Brooks',
    acceptanceCriteria: [
      { id: '2', text: 'Idempotency key', completed: false },
    ],
    createdAt: '2026-12-08T09:00:00.000Z',
    updatedAt: '2026-12-11T10:00:00.000Z',
  },
  {
    id: 'FB-103',
    title: 'Playwright VAT regression matrix',
    description: 'Verify EU VAT rounding',
    status: 'qa_review',
    type: 'QA Test',
    priority: 'High',
    storyPoints: 3,
    assignee: 'Marcus Vance',
    acceptanceCriteria: [],
    createdAt: '2026-12-09T09:00:00.000Z',
    updatedAt: '2026-12-12T10:00:00.000Z',
  },
  {
    id: 'FB-104',
    title: 'Dark mode email receipt',
    description: 'Contrast polish',
    status: 'backlog',
    type: 'Bug',
    priority: 'Low',
    storyPoints: 4 as unknown as 5, // intentional cast test edge? wait keep valid StoryPoints
    assignee: 'Liam Chen',
    acceptanceCriteria: [],
    createdAt: '2026-12-09T11:00:00.000Z',
    updatedAt: '2026-12-09T11:00:00.000Z',
  },
];

// Ensure clean valid points for metrics test
const VALID_SAMPLE_TASKS: TaskItem[] = SAMPLE_TASKS.map((t, idx) =>
  idx === 3 ? { ...t, storyPoints: 2 } : t
);

describe('calculateSprintMetrics', () => {
  it('computes story point completion percentage, active bugs, critical bugs, and QA queue', () => {
    const metrics = calculateSprintMetrics(VALID_SAMPLE_TASKS);

    // Total points: 8 + 5 + 3 + 2 = 18; Done points: 8 -> round(8/18*100) = 44%
    expect(metrics.totalTasks).toBe(4);
    expect(metrics.totalPoints).toBe(18);
    expect(metrics.completedPoints).toBe(8);
    expect(metrics.completionPercentage).toBe(44);

    // Active bugs not in Done: FB-102 (Critical) and FB-104 (Low)
    expect(metrics.activeBugsCount).toBe(2);
    expect(metrics.criticalOpenBugsCount).toBe(1);

    // QA Review queue: FB-103 (3 pts)
    expect(metrics.qaReviewCount).toBe(1);
    expect(metrics.qaReviewPoints).toBe(3);

    const qaStatus = metrics.statusBreakdown.find((s) => s.status === 'qa_review');
    expect(qaStatus).toEqual({
      status: 'qa_review',
      label: 'QA Review',
      count: 1,
      points: 3,
    });

    const criticalRow = metrics.priorityTypeBreakdown.find(
      (p) => p.priority === 'Critical'
    );
    expect(criticalRow).toEqual({
      priority: 'Critical',
      Feature: 1,
      Bug: 1,
      'QA Test': 0,
      total: 2,
    });
  });

  it('handles empty task list without division by zero', () => {
    const metrics = calculateSprintMetrics([]);
    expect(metrics.totalTasks).toBe(0);
    expect(metrics.totalPoints).toBe(0);
    expect(metrics.completionPercentage).toBe(0);
    expect(metrics.activeBugsCount).toBe(0);
    expect(metrics.criticalOpenBugsCount).toBe(0);
  });
});

describe('filterTasks', () => {
  const baseFilters: FilterState = {
    search: '',
    type: 'All',
    priority: 'All',
    bugsOnly: false,
  };

  it('filters by search across title, task ID, and assignee', () => {
    expect(
      filterTasks(VALID_SAMPLE_TASKS, { ...baseFilters, search: 'fb-103' }).map(
        (t) => t.id
      )
    ).toEqual(['FB-103']);

    expect(
      filterTasks(VALID_SAMPLE_TASKS, { ...baseFilters, search: 'elena' }).map(
        (t) => t.id
      )
    ).toEqual(['FB-101']);

    expect(
      filterTasks(VALID_SAMPLE_TASKS, { ...baseFilters, search: 'race' }).map(
        (t) => t.id
      )
    ).toEqual(['FB-102']);
  });

  it('filters by issue type, priority, and Bugs Only toggle', () => {
    expect(
      filterTasks(VALID_SAMPLE_TASKS, { ...baseFilters, type: 'QA Test' }).map(
        (t) => t.id
      )
    ).toEqual(['FB-103']);

    expect(
      filterTasks(VALID_SAMPLE_TASKS, { ...baseFilters, priority: 'Critical' }).map(
        (t) => t.id
      )
    ).toEqual(['FB-101', 'FB-102']);

    expect(
      filterTasks(VALID_SAMPLE_TASKS, {
        ...baseFilters,
        bugsOnly: true,
        priority: 'Critical',
      }).map((t) => t.id)
    ).toEqual(['FB-102']);
  });
});

describe('utility helpers', () => {
  it('generates sequential FB-XXX task IDs and extracts initials', () => {
    expect(generateNextTaskId(VALID_SAMPLE_TASKS)).toBe('FB-105');
    expect(generateNextTaskId([])).toBe('FB-101');
    expect(getInitials('Elena Rostova')).toBe('ER');
    expect(getInitials('Priya')).toBe('PR');
    expect(getInitials('')).toBe('?');
  });
});

describe('JSON import/export validation & CSV serialization', () => {
  it('validates the built-in sample sprint state and round-trips through JSON import', () => {
    const sample = createSampleSprintState();
    expect(sample.tasks.length).toBeGreaterThanOrEqual(12);
    expect(isValidBoardState(sample)).toBe(true);

    const parsed = parseBoardImportJson(JSON.stringify(sample));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.tasks).toHaveLength(sample.tasks.length);
      expect(parsed.data.sprint.name).toBe(sample.sprint.name);
    }
  });

  it('rejects malformed JSON and schema-invalid payloads', () => {
    const badJson = parseBoardImportJson('{not valid json');
    expect(badJson.ok).toBe(false);

    const invalidTaskPayload = parseBoardImportJson(
      JSON.stringify({
        sprint: {
          name: 'Test',
          goal: 'Goal',
          startDate: '2026-01-01',
          endDate: '2026-01-14',
        },
        columns: ['backlog', 'done'],
        tasks: [
          {
            id: 'FB-999',
            title: 'Invalid points task',
            description: '',
            status: 'unknown_col',
            type: 'Bug',
            priority: 'Critical',
            storyPoints: 5,
            assignee: 'Test',
            acceptanceCriteria: [],
            createdAt: '2026-01-01',
            updatedAt: '2026-01-01',
          },
        ],
      })
    );
    expect(invalidTaskPayload.ok).toBe(false);
  });

  it('serializes tasks to CSV with formula neutralization and proper quoting', () => {
    const csv = serializeTasksToCsv([
      {
        ...VALID_SAMPLE_TASKS[0],
        title: 'Handle "quoted", comma title',
        description: '=SUM(A1:A2)',
      },
    ]);

    const lines = csv.split('\r\n');
    expect(lines[0]).toContain('Task ID,Title,Type,Status,Priority,Story Points');
    expect(lines[1]).toContain('"Handle ""quoted"", comma title"');
    expect(lines[1]).toContain("'=SUM(A1:A2)");
  });
});
