import type { Milestone, Task, TaskInput } from '../types';

/** 将 Date 格式化为 yyyy-MM-dd(本地时区) */
export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** 解析 yyyy-MM-dd 为本地时区当天 0 点 */
export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** 今天 0 点对应的 yyyy-MM-dd */
export function todayKey(): string {
  return toDateKey(new Date());
}

/** 从今天(不含)到到期日的剩余天数,超期为负 */
export function daysUntil(dueKey: string): number {
  const due = parseDateKey(dueKey);
  const now = parseDateKey(todayKey());
  return Math.round((due.getTime() - now.getTime()) / 86400000);
}

export function formatDateCN(key: string): string {
  const d = parseDateKey(key);
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
  return `${d.getMonth() + 1}月${d.getDate()}日 周${week}`;
}

function addDays(base: Date, n: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
}

/**
 * 依据 Due Date 距离自动计算里程碑提醒节点
 * 规则:
 * - ≤ 7 天: 提前2天 09:30 冲刺提醒 + 当天 09:00 最终交付
 * - 8~30 天: 期间每个周五 14:00 进度核对 + 提前3天 09:30 冲刺 + 当天 09:00 交付
 * - > 30 天: 期间每月1号/15号 10:00 长周期唤醒 + 提前7天 09:30 + 提前2天 09:30 + 当天 09:00 交付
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
    if (sprint > today) push(sprint, '09:30', 'sprint', `【冲刺提醒】${title} 还有 2 天到期,今天顺手推进一下!`);
  } else if (days <= 30) {
    // 期间每个周五 14:00
    const cursor = new Date(today);
    cursor.setDate(cursor.getDate() + 1);
    while (cursor < due) {
      if (cursor.getDay() === 5) {
        push(cursor, '14:00', 'progress', `【进度核对】${title} 周五啦,和 Elmo 一起过一遍进度吧!`);
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    const sprint = addDays(due, -3);
    if (sprint > today) push(sprint, '09:30', 'sprint', `【冲刺提醒】${title} 还有 3 天到期,抓紧收尾啦!`);
  } else {
    // 期间每月 1 号和 15 号 10:00
    const cursor = new Date(today);
    cursor.setDate(cursor.getDate() + 1);
    while (cursor < due) {
      const day = cursor.getDate();
      if (day === 1 || day === 15) {
        push(cursor, '10:00', 'wake', `【长周期唤醒】${title} 还在稳步进行中,Elmo 提你一口仙气!`);
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    const s7 = addDays(due, -7);
    if (s7 > today) push(s7, '09:30', 'sprint', `【冲刺提醒】${title} 还有 7 天到期,进入最后一周啦!`);
    const s2 = addDays(due, -2);
    if (s2 > today) push(s2, '09:30', 'sprint', `【冲刺提醒】${title} 还有 2 天到期,今天顺手收个尾!`);
  }

  push(due, '09:00', 'final', `【最终交付】${title} 今天就是 Due Date,大功告成就差这一步!`);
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

/** 下一个还没到的检查日 */
export function nextMilestone(task: Task): Milestone | null {
  const now = new Date();
  const todayStr = toDateKey(now);
  const nowHM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const upcoming = task.milestones
    .filter((m) => m.date > todayStr || (m.date === todayStr && m.time >= nowHM))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return upcoming[0] ?? null;
}

/** Elmo 情绪: panic > sweating > watching > chill */
export function getMood(tasks: Task[]): MoodResult {
  const active = tasks.filter((t) => t.status === 'active');
  let mood: MoodResult['mood'] = 'chill';
  for (const t of active) {
    const d = daysUntil(t.dueDate);
    if (d < 0) return MOODS.panic;
    if (d <= 2) mood = 'sweating';
    else if (d <= 7 && mood !== 'sweating') mood = 'watching';
  }
  return MOODS[mood];
}

interface MoodResult {
  mood: 'chill' | 'watching' | 'sweating' | 'panic';
  emoji: string;
  title: string;
  message: string;
}

const MOODS: Record<MoodResult['mood'], MoodResult> = {
  chill: {
    mood: 'chill',
    emoji: '😎',
    title: '悠闲开心',
    message: '嗨!今天风平浪静,Elmo 陪你稳稳推进工作~',
  },
  watching: {
    mood: 'watching',
    emoji: '👀',
    title: '认真盯梢',
    message: 'Elmo 正在帮你盯着进度哦,每天顺手做一点就不慌!',
  },
  sweating: {
    mood: 'sweating',
    emoji: '😅',
    title: '擦汗着急',
    message: '大事不妙!有工作快到 Due Date 啦,Elmo 已经开始搓手手紧张了!',
  },
  panic: {
    mood: 'panic',
    emoji: '😱',
    title: '抱头崩溃',
    message: '警报警报!有任务超期啦,快救救 Elmo,不然老板要来找人啦!',
  },
};

/** 今日通报:所有今天/明天到期或已超期的任务 */
export function getUrgentToday(tasks: Task[]): Task[] {
  return tasks.filter((t) => {
    if (t.status !== 'active') return false;
    const d = daysUntil(t.dueDate);
    return d <= 1;
  });
}

export const QUOTES = [
  '太棒啦!Elmo 宣布:你就是今天的最强打工人!',
  '叮!又一个任务被你漂亮收服,Elmo 想给你发小红花!',
  '干得漂亮!Elmo 高兴得毛都竖起来啦!',
  '老板看到都会感动的那种完成度,Elmo 为你骄傲!',
  'Elmo 疯狂鼓掌!这个任务的难度根本拦不住你!',
  '今晚必须奖励自己一顿好吃的,Elmo 批准了!',
  '又稳稳拿下一个,Elmo 已经开始期待下一个夸你的机会啦!',
];

export const EXCUSES = [
  '客户还在周游世界,联系不上',
  '系统维护中,数据暂时打不开',
  '队友的文档还没发我,等米下锅',
  '打印机罢工了,证据已拍照留存',
  '精神状态不佳,Elmo 建议明天效率翻倍',
  '灵感需要发酵,明天就是最佳火候',
  '昨天加班太狠,今天回血是科学行为',
];
