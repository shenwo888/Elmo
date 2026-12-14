import type { Task } from '../types';

const STORAGE_KEY = 'elmo-work-assistant.tasks.v1';
const REPORT_KEY = 'elmo-work-assistant.lastReportDate';

export function loadTasks(): Task[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.filter(
      (t): t is Task =>
        t && typeof t.id === 'string' && typeof t.title === 'string' && typeof t.dueDate === 'string'
    );
  } catch {
    return null;
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // 存储空间满等情况,静默忽略
  }
}

/** 今天是否已经弹过每日通报 */
export function wasReportShownToday(): boolean {
  const today = new Date().toDateString();
  try {
    return localStorage.getItem(REPORT_KEY) === today;
  } catch {
    return false;
  }
}

export function markReportShown(): void {
  try {
    localStorage.setItem(REPORT_KEY, new Date().toDateString());
  } catch {
    // ignore
  }
}

export function exportJSON(tasks: Task[]): void {
  const payload = JSON.stringify({ app: 'elmo-work-assistant', version: 1, tasks }, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `elmo-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/** 导入 JSON 备份,返回合并后的任务数;格式不对返回 -1 */
export function importJSON(file: File, existing: Task[]): Promise<number> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incoming: unknown = Array.isArray(parsed) ? parsed : parsed?.tasks;
        if (!Array.isArray(incoming)) {
          resolve(-1);
          return;
        }
        const valid = incoming.filter(
          (t): t is Task =>
            t &&
            typeof t === 'object' &&
            typeof (t as Task).id === 'string' &&
            typeof (t as Task).title === 'string' &&
            typeof (t as Task).dueDate === 'string'
        );
        const ids = new Set(existing.map((t) => t.id));
        const fresh = valid
          .filter((t) => !ids.has(t.id))
          .map((t) => ({ ...t, status: t.status === 'done' ? ('done' as const) : ('active' as const) }));
        resolve(fresh.length);
        if (fresh.length > 0) {
          existing.push(...fresh);
        }
      } catch {
        resolve(-1);
      }
    };
    reader.onerror = () => resolve(-1);
    reader.readAsText(file);
  });
}
