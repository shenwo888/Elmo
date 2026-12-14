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
        <h2 className="mb-2 text-2xl font-bold text-charcoal">Your plate is clear!</h2>
        <p className="mb-6 text-lg text-charcoal/60">Elmo gives you a big thumbs up — go enjoy a nice cup of tea~</p>
        <BigButton onClick={onAdd}>➕ Add a New Task</BigButton>
      </div>
    );
  }
  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 flex items-center gap-2 text-xl font-bold text-charcoal">
          🔥 On the Brink <span className="text-sm font-normal text-elmo">overdue / due within 3 days</span>
        </h2>
        {urgent.length === 0 ? (
          <p className="rounded-2xl bg-white/70 p-4 text-charcoal/50">Nothing on the brink — keep it up!</p>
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
          ⏳ Steady Progress <span className="text-sm font-normal text-charcoal/50">longer-cycle tasks</span>
        </h2>
        {steady.length === 0 ? (
          <p className="rounded-2xl bg-white/70 p-4 text-charcoal/50">Nothing here yet — add a long-cycle task and let Elmo break it down for you.</p>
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
  const daysText = overdue ? `${-d} day${-d === 1 ? '' : 's'} overdue` : d === 0 ? 'Due today' : `${d} day${d === 1 ? '' : 's'} left`;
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
      <p className="text-base text-charcoal/60">Due {task.dueDate} · Next check-in: {nextLabel(task)}</p>
      {task.note && <p className="mt-2 rounded-xl bg-elmo-mist p-3 text-base text-charcoal/70">{task.note}</p>}
      {task.checkIns > 0 && (
        <p className="mt-2 text-sm font-bold text-moss">🐾 Checked in {task.checkIns} time{task.checkIns === 1 ? '' : 's'}</p>
      )}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <BigButton variant="ghost" onClick={() => onCheckIn(task.id)}>
          Check In +1
        </BigButton>
        <BigButton variant="sunshine" onClick={() => onSync(task)}>
          📅 Sync to Calendar
        </BigButton>
        <BigButton variant="moss" onClick={() => onDone(task)}>
          All Done!
        </BigButton>
      </div>
    </div>
  );
}
