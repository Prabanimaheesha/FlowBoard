export type ColumnStatus = 'backlog' | 'in_progress' | 'qa_review' | 'done';

export type IssueType = 'Feature' | 'Bug' | 'QA Test';

export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';

export type StoryPoints = 1 | 2 | 3 | 5 | 8 | 13;

export type ThemeMode = 'dark' | 'light';

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  status: ColumnStatus;
  type: IssueType;
  priority: Priority;
  storyPoints: StoryPoints;
  assignee: string;
  acceptanceCriteria: ChecklistItem[];
  createdAt: string;
  updatedAt: string;
}

export interface SprintMetadata {
  name: string;
  goal: string;
  startDate: string;
  endDate: string;
}

export interface BoardState {
  version: number;
  sprint: SprintMetadata;
  columns: ColumnStatus[];
  tasks: TaskItem[];
}

export interface FilterState {
  search: string;
  type: 'All' | IssueType;
  priority: 'All' | Priority;
  bugsOnly: boolean;
}

export interface ColumnDefinition {
  id: ColumnStatus;
  title: string;
  description: string;
}

export const WORKFLOW_COLUMNS: ColumnDefinition[] = [
  { id: 'backlog', title: 'Backlog', description: 'Prioritized sprint scope' },
  { id: 'in_progress', title: 'In Progress', description: 'Active engineering work' },
  { id: 'qa_review', title: 'QA Review', description: 'Awaiting test verification' },
  { id: 'done', title: 'Done', description: 'Verified & release-ready' },
];

export const ISSUE_TYPES: IssueType[] = ['Feature', 'Bug', 'QA Test'];

export const PRIORITIES: Priority[] = ['Critical', 'High', 'Medium', 'Low'];

export const STORY_POINT_OPTIONS: StoryPoints[] = [1, 2, 3, 5, 8, 13];
