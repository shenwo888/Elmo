import { useMemo, useState } from 'react';
import type { Task } from '../types';
import { BigButton } from './ui';
import { daysUntil, formatDateCN, toDateKey } from '../lib/taskEngine';

const WEEK = ['日', '一', '二', '三', '四', '五', '六'];

interface DayMark {
  key: string;
  day: number;
  inMonth: boolean;
  isToday: boolean;
  dueTasks: Task[];
  milestoneTasks: Task[];
}

interface Props {
  tasks: Task[];
  onSync: (t: Task) => void;
  onDone: (t: Task) => void;
  onAddForDate: (dateKey: string) => void;
}

export function MonthCalendar({ tasks, onSync, onDone, onAddForDate }: Props) {
  const [view, setView] = useState(() => {
    const n = new Date();
    return { y: n.getFullYear(), m: n.getMonth() };
  });
  const [selected, setSelected] = useState<string | null>(null);

  const grid = useMemo<DayMark[]>(() => {
    const first = new Date(view.y, view.m, 1);
    const startPad = first.getDay();
    const cells: DayMark[] = [];
    const todayStr = toDateKey(new Date());
    const active = tasks.filter((t) => t.status === 'active');

    for (let i = 0; i < 42; i++) {
      const d = new Date(view.y, view.m, 1 - startPad + i);
      const key = toDateKey(d);
      cells.push({
        key,
        day: d.getDate(),
        inMonth: d.getMonth() === view.m,
        isToday: key === todayStr,
        dueTasks: active.filter((t) => t.dueDate === key),
        milestoneTasks: active.filter((t) => t.dueDate !== key && t.milestones.some((ms) => ms.date === key)),
      });
    }
    return cells;
  }, [view, tasks]);

  const shift = (delta: number) => {
    setView((v) => {
      const d = new Date(v.y, v.m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
    setSelected(null);
  };

  const kindShort: Record<string, string> = {
    progress: '进度核对',
    sprint: '冲刺提醒',
    final: '最终交付',
    wake: '长周期唤醒',
  };

  const selDue = selected ? grid.find((c) => c.key === selected)?.dueTasks ?? [] : [];
  const selMs = selected ? grid.find((c) => c.key === selected)?.milestoneTasks ?? [] : [];
  const hasAny = selDue.length + selMs.length > 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl bg-white p-3 shadow-card">
        <button onClick={() => shift(-1)} className="rounded-xl px-4 py-2 text-2xl font-bold text-elmo active:bg-elmo-pale" aria-label="上个月">
          ‹
        </button>
        <h2 className="text-2xl font-bold text-charcoal">
          {view.y} 年 {view.m + 1} 月
        </h2>
        <button onClick={() => shift(1)} className="rounded-xl px-4 py-2 text-2xl font-bold text-elmo active:bg-elmo-pale" aria-label="下个月">
          ›
        </button>
      </div>

      <div className="rounded-3xl bg-white p-3 shadow-card">
        <div className="grid grid-cols-7 gap-1 text-center text-sm font-bold text-charcoal/50">
          {WEEK.map((w) => (
            <div key={w} className="py-1">
              {w}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {grid.map((c) => {
            const hasDue = c.dueTasks.length > 0;
            const hasMs = c.milestoneTasks.length > 0;
            const isSelected = selected === c.key;
            return (
              <button
                key={c.key}
                onClick={() => setSelected(isSelected ? null : c.key)}
                className={`aspect-square rounded-xl p-1 text-center text-base font-bold transition-all active:scale-95 sm:text-lg ${
                  isSelected
                    ? 'bg-white text-elmo-deeper ring-4 ring-elmo shadow-card'
                    : !c.inMonth
                      ? 'text-charcoal/20'
                      : c.isToday
                        ? 'bg-elmo text-white ring-2 ring-elmo-dark'
                        : hasDue
                          ? 'bg-elmo-pale text-elmo-deeper'
                          : hasMs
                            ? 'bg-sunshine-pale text-sunshine-deep'
                            : 'text-charcoal hover:bg-elmo-mist'
                }`}
              >
                {c.day}
                {hasDue && <span className="block text-[10px] leading-tight">截止</span>}
                {!hasDue && hasMs && <span className="block text-[10px] leading-tight">检查</span>}
              </button>
            );
          })}
        </div>
      </div>

      {selected && (
        <div className="animate-pop-in rounded-3xl border-2 border-elmo bg-white p-5 shadow-card">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="text-xl font-extrabold text-charcoal">📅 {formatDateCN(selected)}</h3>
            {selected !== toDateKey(new Date()) && (
              <button
                onClick={() => onAddForDate(selected)}
                className="shrink-0 rounded-full bg-elmo px-4 py-2 text-base font-bold text-white active:scale-95"
              >
                + 在这一天添加新工作
              </button>
            )}
          </div>

          {!hasAny ? (
            <div className="py-4 text-center">
              <p className="text-4xl">🌊</p>
              <p className="mt-2 text-lg text-charcoal/60">这一天风平浪静,没有安排任务哦~</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {selDue.map((t) => (
                <li key={`due-${t.id}`} className="rounded-2xl border-2 border-elmo bg-elmo-mist p-4">
                  <p className="text-base font-bold text-elmo">🏁 最终截止日(Due Date)</p>
                  <p className="mt-1 text-lg font-bold text-charcoal">{t.title}</p>
                  {t.note && <p className="mt-1 rounded-xl bg-white/80 p-2 text-base text-charcoal/70">{t.note}</p>}
                  {daysUntil(t.dueDate) < 0 && <p className="mt-1 text-base font-bold text-elmo">⚠️ 此任务已超期</p>}
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <BigButton variant="sunshine" onClick={() => onSync(t)}>
                      📅 同步日历
                    </BigButton>
                    <BigButton variant="moss" onClick={() => onDone(t)}>
                      大功告成
                    </BigButton>
                  </div>
                </li>
              ))}
              {selMs.map((t) => {
                const ms = t.milestones.filter((m) => m.date === selected);
                const kindText = ms.map((m) => `${kindShort[m.kind] ?? m.kind} ${m.time}`).join(' / ');
                return (
                  <li key={`ms-${t.id}`} className="rounded-2xl border-2 border-sunshine bg-sunshine-pale/50 p-4">
                    <p className="text-base font-bold text-sunshine-deep">⏰ 检查日 · {kindText}</p>
                    <p className="mt-1 text-lg font-bold text-charcoal">{t.title}</p>
                    {t.note && <p className="mt-1 rounded-xl bg-white/80 p-2 text-base text-charcoal/70">{t.note}</p>}
                    <p className="mt-1 text-base text-charcoal/60">最终截止 {t.dueDate}</p>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <BigButton variant="sunshine" onClick={() => onSync(t)}>
                        📅 同步日历
                      </BigButton>
                      <BigButton variant="moss" onClick={() => onDone(t)}>
                        大功告成
                      </BigButton>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
      <p className="text-center text-base text-charcoal/40">
        点红点是截止日,点黄点是 Elmo 检查日;点任意日期都能看当天安排
      </p>
    </div>
  );
}
