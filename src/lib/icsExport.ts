import type { Milestone, Task } from '../types';

const KIND_EMOJI: Record<Milestone['kind'], string> = {
  progress: '📋',
  sprint: '🔥',
  final: '🏁',
  wake: '⏰',
};

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** yyyy-MM-dd + HH:mm -> ICS 本地时间 20261212T093000 */
function toICSDateTime(dateKey: string, time: string): string {
  const [y, m, d] = dateKey.split('-');
  const [hh, mm] = time.split(':');
  return `${y}${m}${d}T${hh}${mm}00`;
}

function nowStamp(): string {
  const d = new Date();
  return (
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T` +
    `${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  );
}

function escapeICS(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

/** 按规范每行不超过 75 字节,超长折行(续行前加空格) */
function foldLine(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 73) return line;
  let out = '';
  let chunk = '';
  let len = 0;
  for (const ch of line) {
    const chLen = new TextEncoder().encode(ch).length;
    if (len + chLen > 73) {
      out += (out ? '\r\n ' : '') + chunk;
      chunk = ch;
      len = chLen;
    } else {
      chunk += ch;
      len += chLen;
    }
  }
  out += (out ? '\r\n ' : '') + chunk;
  return out;
}

function eventLines(idx: number, task: Task, m: Milestone): string[] {
  const emoji = KIND_EMOJI[m.kind];
  const summary = `${emoji} Elmo reminder: ${m.label}`;
  const desc =
    `Task: ${task.title}\n` +
    `Final due date: ${task.dueDate}\n` +
    (task.note ? `Notes: ${task.note}\n` : '') +
    `— from Elmo Task Buddy. A little today beats a lot tomorrow!`;
  const dtEnd = toICSDateTime(m.date, shiftTime(m.time, m.kind === 'final' ? 60 : 30));
  return [
    'BEGIN:VEVENT',
    `UID:elmo-${task.id}-${m.id}-${idx}@elmo-assistant`,
    `DTSTAMP:${nowStamp()}`,
    `DTSTART;TZID=Asia/Shanghai:${toICSDateTime(m.date, m.time)}`,
    `DTEND;TZID=Asia/Shanghai:${dtEnd}`,
    foldLine(`SUMMARY:${escapeICS(summary)}`),
    foldLine(`DESCRIPTION:${escapeICS(desc)}`),
    'BEGIN:VALARM',
    'TRIGGER;RELATED=START:-PT15M',
    'ACTION:DISPLAY',
    foldLine(`DESCRIPTION:${escapeICS(`⏰ 15 minutes ahead: ${summary}`)}`),
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER;RELATED=START:PT0S',
    'ACTION:DISPLAY',
    foldLine(`DESCRIPTION:${escapeICS(`🔔 On-time bell: ${summary}`)}`),
    'END:VALARM',
    'END:VEVENT',
  ];
}

function shiftTime(time: string, addMinutes: number): string {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + addMinutes;
  return `${pad(Math.floor(total / 60) % 24)}:${pad(total % 60)}`;
}

/** 生成完整 .ics 文本(含 VTIMEZONE,避免部分系统忽略本地时间) */
export function buildICS(task: Task): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Elmo Work Assistant//CN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Elmo Task Buddy',
    'X-WR-TIMEZONE:Asia/Shanghai',
    'BEGIN:VTIMEZONE',
    'TZID:Asia/Shanghai',
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:+0800',
    'TZOFFSETTO:+0800',
    'TZNAME:CST',
    'END:STANDARD',
    'END:VTIMEZONE',
  ];
  task.milestones.forEach((m, i) => lines.push(...eventLines(i, task, m)));
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

/**
 * 触发 .ics 下载。
 * iPhone Safari 会直接弹出原生"添加到日历"确认界面。
 */
export function exportTaskToCalendar(task: Task): void {
  const ics = buildICS(task);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ElmoReminder-${task.title.replace(/[\\/:*?"<>|]/g, '_')}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
