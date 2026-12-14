import type { Task } from '../types';
import { Modal, BigButton } from './ui';
import { formatDateCN, daysUntil } from '../lib/taskEngine';

/** Post-save success modal with all computed reminder dates + calendar export CTA */
export function SyncModal({
  task,
  onClose,
  onSync,
}: {
  task: Task | null;
  onClose: () => void;
  onSync: (t: Task) => void;
}) {
  if (!task) return null;
  return (
    <Modal show onClose={onClose}>
      <div className="p-6">
        <div className="mb-4 text-center">
          <p className="text-5xl">🎊</p>
          <h2 className="mt-2 text-2xl font-extrabold text-charcoal">Task saved!</h2>
          <p className="mt-1 text-lg text-charcoal/70">
            Elmo broke "{task.title}" into {task.milestones.length} reminder node{task.milestones.length === 1 ? '' : 's'}:
          </p>
        </div>
        <ul className="mb-5 space-y-2">
          {task.milestones.map((m) => (
            <li key={m.id} className="rounded-2xl bg-elmo-mist px-4 py-3">
              <p className="text-base font-bold text-charcoal">
                📅 {formatDateCN(m.date)} at {m.time}
              </p>
              <p className="text-base text-charcoal/70">{m.label}</p>
            </li>
          ))}
        </ul>
        <div className="space-y-2">
          <BigButton onClick={() => onSync(task)} className="!text-2xl !py-5 animate-breathe">
            📅 Add All to Apple Calendar (Lock-Screen Alarms)
          </BigButton>
          <BigButton variant="ghost" onClick={onClose}>
            Maybe later
          </BigButton>
        </div>
        <p className="mt-3 text-center text-sm text-charcoal/50">
          On iPhone, tapping this opens the system calendar prompt — tap "Add All" to finish. Each reminder rings twice: 15 minutes ahead and on time.
        </p>
      </div>
    </Modal>
  );
}

/** Daily-first-open briefing from Elmo */
export function DailyReportModal({
  tasks,
  onAck,
  onPostpone,
  onHurry,
}: {
  tasks: Task[];
  onAck: () => void;
  onPostpone: (id: string) => void;
  onHurry: () => void;
}) {
  if (tasks.length === 0) return null;
  return (
    <Modal show onClose={onAck}>
      <div className="p-6">
        <div className="mb-4 text-center">
          <p className="text-5xl">📢</p>
          <h2 className="mt-2 text-2xl font-extrabold text-charcoal">Elmo's Daily Work Briefing</h2>
        </div>
        <ul className="mb-5 space-y-3">
          {tasks.map((t) => {
            const d = daysUntil(t.dueDate);
            const tone = d < 0 ? 'bg-elmo text-white' : 'bg-sunshine-pale text-charcoal';
            return (
              <li key={t.id} className={`rounded-2xl p-4 ${tone}`}>
                <p className="text-lg font-bold">{t.title}</p>
                <p className="mt-1 text-base">
                  {d < 0
                    ? `It's ${-d} day${-d === 1 ? '' : 's'} overdue (due ${t.dueDate}) — Elmo is worried!`
                    : d === 0
                      ? "Due today — one last push and it's done!"
                      : `Due tomorrow (${t.dueDate}) — today is the day to move it forward!`}
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2">
                  <button
                    onClick={onHurry}
                    className="w-full rounded-xl bg-white/90 px-4 py-3 text-base font-bold text-charcoal active:scale-[0.98]"
                  >
                    🔊 Hear Elmo's hurry-up nudge
                  </button>
                  {d < 0 && (
                    <button
                      onClick={() => onPostpone(t.id)}
                      className="w-full rounded-xl bg-white/90 px-4 py-3 text-base font-bold text-charcoal active:scale-[0.98]"
                    >
                      😮‍💨 Snooze 1 day (excuse: {t.postponedDate ? 'already used one — for real this time' : 'pick a funny excuse'})
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <BigButton onClick={onAck} className="!py-5">
          💪 Got it — on it now!
        </BigButton>
      </div>
    </Modal>
  );
}
