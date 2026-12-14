export type TaskStatus = 'active' | 'done';

export interface Milestone {
  id: string;
  label: string;
  /** ISO 日期 yyyy-MM-dd */
  date: string;
  /** HH:mm 24 小时制 */
  time: string;
  kind: 'progress' | 'sprint' | 'final' | 'wake';
}

export interface Task {
  id: string;
  title: string;
  note: string;
  /** 最终截止日期 yyyy-MM-dd */
  dueDate: string;
  createdAt: string;
  status: TaskStatus;
  completedAt: string | null;
  checkIns: number;
  /** 已被用户延后的日期 yyyy-MM-dd(仅影响看板提示) */
  postponedDate: string | null;
  milestones: Milestone[];
}

export interface TaskInput {
  title: string;
  note: string;
  dueDate: string;
}

export type ElmoMood = 'chill' | 'watching' | 'sweating' | 'panic';

export interface MoodInfo {
  mood: ElmoMood;
  emoji: string;
  title: string;
  message: string;
}
