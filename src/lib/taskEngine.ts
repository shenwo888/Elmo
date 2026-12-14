import type { Milestone, Task, TaskInput, MoodInfo } from '../types';

/** Format a Date as yyyy-MM-dd (local timezone) */
export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Parse yyyy-MM-dd as local midnight */
export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Today's yyyy-MM-dd */
export function todayKey(): string {
  return toDateKey(new Date());
}

/** Days from today (exclusive) to due date; negative if overdue */
export function daysUntil(dueKey: string): number {
  const due = parseDateKey(dueKey);
  const now = parseDateKey(todayKey());
  return Math.round((due.getTime() - now.getTime()) / 86400000);
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDateCN(key: string): string {
  const d = parseDateKey(key);
  return `${WEEKDAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

function addDays(base: Date, n: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
}

/**
 * Auto-compute milestone reminder nodes by due-date distance:
 * - ≤ 7 days: T-2 09:30 sprint + due-day 09:00 final
 * - 8–30 days: every Friday 14:00 progress check + T-3 09:30 sprint + due-day 09:00 final
 * - > 30 days: 1st & 15th monthly 10:00 wake-up + T-7 09:30 + T-2 09:30 + due-day 09:00 final
 */
export function computeMilestones(title: string, dueKey: string): Milestone[] {
  const due = parseDateKey(dueKey);
  const today = parseDateKey(todayKey());
  const days = Math.round((due.getTime() - today.getTime()) / 86400000);
  const list: Milestone[] = [];
  let seq = 0;
  const push = (date: Date, time: string, kind: Milestone['kind'], label: string) =>
    list.push({ id: `m${seq++}`, date: toDateKey(date), time, kind, label });

  if (days <= 7) {
    const sprint = addDays(due, -2);
    if (sprint > today)
      push(sprint, '09:30', 'sprint', `Sprint time! "${title}" is due in 2 days — a little push today goes a long way!`);
  } else if (days <= 30) {
    const cursor = new Date(today);
    cursor.setDate(cursor.getDate() + 1);
    while (cursor < due) {
      if (cursor.getDay() === 5) {
        push(cursor, '14:00', 'progress', `Weekly check-in: it's Friday! Review "${title}" progress with Elmo.`);
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    const sprint = addDays(due, -3);
    if (sprint > today) push(sprint, '09:30', 'sprint', `Sprint time! "${title}" is due in 3 days — let's wrap it up!`);
  } else {
    const cursor = new Date(today);
    cursor.setDate(cursor.getDate() + 1);
    while (cursor < due) {
      const day = cursor.getDate();
      if (day === 1 || day === 15) {
        push(cursor, '10:00', 'wake', `Gentle nudge: long-running task "${title}" is still on track — Elmo believes in you!`);
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    const s7 = addDays(due, -7);
    if (s7 > today) push(s7, '09:30', 'sprint', `Sprint time! "${title}" is due in 7 days — final week, let's go!`);
    const s2 = addDays(due, -2);
    if (s2 > today) push(s2, '09:30', 'sprint', `Sprint time! "${title}" is due in 2 days — a small wrap-up today!`);
  }

  push(due, '09:00', 'final', `Delivery day! "${title}" is due today — one last step to glory!`);
  list.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return list.map((m, i) => ({ ...m, id: `m${i}` }));
}

export function createTask(input: TaskInput): Task {
  return {
    id: `t${Date.now()}${Math.floor(Math.random() * 1000)}`,
    title: input.title.trim(),
    note: input.note.trim(),
    dueDate: input.dueDate,
    createdAt: new Date().toISOString(),
    status: 'active',
    completedAt: null,
    checkIns: 0,
    postponedDate: null,
    milestones: computeMilestones(input.title, input.dueDate),
  };
}

/** Next upcoming check-in node */
export function nextMilestone(task: Task): Milestone | null {
  const now = new Date();
  const todayStr = toDateKey(now);
  const nowHM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const upcoming = task.milestones
    .filter((m) => m.date > todayStr || (m.date === todayStr && m.time >= nowHM))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return upcoming[0] ?? null;
}

/** Elmo mood: panic > sweating > watching > chill */
export function getMood(tasks: Task[]): MoodInfo {
  const active = tasks.filter((t) => t.status === 'active');
  let mood: MoodInfo['mood'] = 'chill';
  for (const t of active) {
    const d = daysUntil(t.dueDate);
    if (d < 0) return MOODS.panic;
    if (d <= 2) mood = 'sweating';
    else if (d <= 7 && mood !== 'sweating') mood = 'watching';
  }
  return MOODS[mood];
}

const MOODS: Record<MoodInfo['mood'], MoodInfo> = {
  chill: {
    mood: 'chill',
    emoji: '😎',
    title: 'Smooth & Happy',
    message: "Hi there! Calm seas today — Elmo is cheering you on, one step at a time~",
  },
  watching: {
    mood: 'watching',
    emoji: '👀',
    title: 'On Watch Duty',
    message: "Elmo is keeping an eye on your progress. A little each day keeps the worry away!",
  },
  sweating: {
    mood: 'sweating',
    emoji: '😅',
    title: 'Wiping Sweat!',
    message: "Uh oh! A task is due very soon — Elmo is wringing his little paws nervously!",
  },
  panic: {
    mood: 'panic',
    emoji: '😱',
    title: 'Head-in-Hands Panic',
    message: "Alarm! Alarm! Something is overdue — rescue Elmo before the boss comes looking!",
  },
};

/** Today's briefing: due today, tomorrow, or overdue */
export function getUrgentToday(tasks: Task[]): Task[] {
  return tasks.filter((t) => {
    if (t.status !== 'active') return false;
    const d = daysUntil(t.dueDate);
    return d <= 1;
  });
}

export const QUOTES = [
  'Amazing! Elmo officially declares you the Mightiest Worker of the Day!',
  'Ding! Another task beautifully tamed — Elmo wants to award you a gold star!',
  'Nicely done! Elmo is so happy his fur is standing on end!',
  'The kind of finish that would move your boss to tears — Elmo is so proud of you!',
  'Elmo is clapping like crazy! Nothing gets in your way!',
  'You deserve a treat tonight — approved and stamped by Elmo!',
  'Another one down! Elmo is already looking forward to cheering you on again!',
];

export const EXCUSES = [
  'the client is traveling the world and cannot be reached',
  'the system is under maintenance, files temporarily locked',
  'still waiting on a teammate’s notes — no dough, no bread',
  'the printer went on strike, photo evidence attached',
  'not in peak form today — Elmo prescribes double speed tomorrow',
  'great ideas need to marinate; tomorrow they’ll be perfectly ripe',
  'worked late yesterday; scientific recovery, honestly',
];
