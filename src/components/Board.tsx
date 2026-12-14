import type { Task } from '../types';
import { BigButton } from './ui';

interface Props {
  urgent: Task[];
  steady: Task[];
  daysUntil: (t: Task) => number;
  nextLabel: (t: Task) => string;
  onCheckIn: (id: string) => void;
  onSync: (t: Task) => void;
  onDone: (t: Task) => void;
  onAdd: () => void;
}

export function Board({ urgent, steady, daysUntil, nextLabel, onCheckIn, onSync, onDone, onAdd }: Omit<Props, 'mood'>) {
  const empty = urgent.length === 0 && steady.length === 0;
  if (empty) {
    return (
      <div className="rounded-3xl bg-white p-10 text-center shadow-card">
        <p className="mb-3 text-6xl">🎉</p>
        <h2 className="mb-2 text-2xl font-bold text-charcoal">所有工作都清空啦!</h2>
        <p className="mb-6 text-lg text-charcoal/60">Elmo 竖起了大拇指,去喝杯茶休息一下吧~</p>
        <BigButton onClick={onAdd}>➕ 记一个新任务</BigButton>
      </div>
    );
  }
  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 flex items-center gap-2 text-xl font-bold text-charcoal">
          🔥 火烧眉毛 <span className="text-sm font-normal text-elmo">超期 / 3 天内到期</span>
        </h2>
        {urgent.length === 0 ? (
          <p className="rounded-2xl bg-white/70 p-4 text-charcoal/50">没有火烧眉毛的任务,继续保持!</p>
        ) : (
          <div className="space-y-3">
            {urgent.map((t) => (
              <TaskCard key={t.id} task={t} hot daysUntil={daysUntil} nextLabel={nextLabel} onCheckIn={onCheckIn} onSync={onSync} onDone={onDone} />
            ))}
          </div>
        )}
      </section>
      <section>
        <h2 className="mb-3 flex items-center gap-2 text-xl font-bold text-charcoal">
          ⏳ 稳步推进中 <span className="text-sm font-normal text-charcoal/50">长周期任务</span>
        </h2>
        {steady.length === 0 ? (
          <p className="rounded-2xl bg-white/70 p-4 text-charcoal/50">这里暂时空着,加个长周期任务让 Elmo 帮你拆解吧。</p>
        ) : (
          <div className="space-y-3">
            {steady.map((t) => (
              <TaskCard key={t.id} task={t} daysUntil={daysUntil} nextLabel={nextLabel} onCheckIn={onCheckIn} onSync={onSync} onDone={onDone} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function TaskCard({
  task,
  hot = false,
  daysUntil,
  nextLabel,
  onCheckIn,
  onSync,
  onDone,
}: {
  task: Task;
  hot?: boolean;
  daysUntil: (t: Task) => number;
  nextLabel: (t: Task) => string;
  onCheckIn: (id: string) => void;
  onSync: (t: Task) => void;
  onDone: (t: Task) => void;
}) {
  const d = daysUntil(task);
  const overdue = d < 0;
  const daysText = overdue ? `已超期 ${-d} 天` : d === 0 ? '今天到期' : `还有 ${d} 天`;
  return (
    <div
      className={`rounded-3xl bg-white p-5 shadow-card transition-transform active:scale-[0.99] ${
        hot ? 'border-2 border-elmo' : 'border border-elmo-pale'
      }`}
    >
      <div className="mb-2 flex items-start justify-between gap-3">
        <h3 className="text-xl font-bold leading-snug text-charcoal">{task.title}</h3>
        <span
          className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold ${
            overdue ? 'bg-elmo text-white' : hot ? 'bg-elmo-pale text-elmo' : 'bg-sunshine-pale text-sunshine-deep'
          }`}
        >
          {daysText}
        </span>
      </div>
      <p className="text-base text-charcoal/60">截止 {task.dueDate} · 下一个检查日:{nextLabel(task)}</p>
      {task.note && <p className="mt-2 rounded-xl bg-elmo-mist p-3 text-base text-charcoal/70">{task.note}</p>}
      {task.checkIns > 0 && (
        <p className="mt-2 text-sm font-bold text-moss">🐾 已推进打卡 {task.checkIns} 次</p>
      )}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <BigButton variant="ghost" onClick={() => onCheckIn(task.id)}>
          推进打卡 +1
        </BigButton>
        <BigButton variant="sunshine" onClick={() => onSync(task)}>
          📅 同步日历
        </BigButton>
        <BigButton variant="moss" onClick={() => onDone(task)}>
          大功告成
        </BigButton>
      </div>
    </div>
  );
}
