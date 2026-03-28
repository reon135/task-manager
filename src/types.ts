export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  scheduledDate: string | null; // ISO date string
  scheduledTime: string | null; // HH:mm
  createdAt: string;
  updatedAt: string;
  color: string;
}

export type ViewMode = 'board' | 'calendar' | 'list';

export const STATUS_LABELS: Record<TaskStatus, string> = {
  'todo': '未着手',
  'in-progress': '進行中',
  'done': '完了',
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: '低',
  medium: '中',
  high: '高',
};

export const TASK_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e',
  '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#06b6d4', '#3b82f6',
];
