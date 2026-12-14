import { useEffect, useMemo, useRef, useState } from 'react';
import type { Task, TaskInput } from './types';
import {
  computeMilestones,
  createTask,
  daysUntil,
  formatDateCN,
  getMood,
  getUrgentToday,
  nextMilestone,
  QUOTES,
} from './lib/taskEngine';
import { loadTasks, saveTasks, wasReportShownToday, markReportShown } from './lib/storage';
import { exportTaskToCalendar } from './lib/icsExport';
import { MoodBoard } from './components/MoodBoard';
import { Board } from './components/Board';
import { MonthCalendar } from './components/MonthCalendar';
import { Achievements } from './components/Achievements';
import { DailyReportModal, SyncModal } from './components/Modals';
import { Modal, BigButton } from './components/ui';
import { ElmoPopStage } from './components/ElmoPopStage';
import { playElmoVoice, isVoiceMuted, setVoiceMuted, stopCurrentVoice, type VoiceScene } from './utils/elmoVoice';

type Tab = 'board' | 'calendar' | 'trophy';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks() ?? []);
  const [tab, setTab] = useState<Tab>('board');
  const [showAdd, setShowAdd] = useState(false);
  const [prefillDate, setPrefillDate] = useState<string>('');
  const [syncTask, setSyncTask] = useState<Task | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [stageScene, setStageScene] = useState<VoiceScene | null>(null);
  const [stageLine, setStageLine] = useState<string | null>(null);
  const [voiceMuted, setVoiceMutedLocal] = useState(() => isVoiceMuted());
  const reportChecked = useRef(false);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  // Daily briefing: show once per day when there are urgent tasks
  useEffect(() => {
    if (reportChecked.current) return;
    reportChecked.current = true;
    if (!wasReportShownToday() && getUrgentToday(tasks).length > 0) {
      setReportOpen(true);
    }
    markReportShown();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const active = useMemo(() => tasks.filter((t) => t.status === 'active'), [tasks]);
  const done = useMemo(
    () => tasks.filter((t) => t.status === 'done').sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? '')),
    [tasks]
  );
  const mood = getMood(tasks);
  const overdueCount = active.filter((t) => daysUntil(t.dueDate) < 0).length;
  const soonCount = active.filter((t) => daysUntil(t.dueDate) >= 0 && daysUntil(t.dueDate) <= 3).length;
  const urgent = active
    .filter((t) => daysUntil(t.dueDate) <= 3)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const steady = active.filter((t) => daysUntil(t.dueDate) > 3).sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const nextLabel = (t: Task) => {
    const m = nextMilestone(t);
    return m ? `${formatDateCN(m.date)} ${m.time}` : 'All check-ins done';
  };

  const addTask = (input: TaskInput) => {
    const t = createTask(input);
    setTasks((prev) => [t, ...prev]);
    setShowAdd(false);
    setPrefillDate('');
    setSyncTask(t);
  };

  const openAddForDate = (dateKey: string) => {
    setPrefillDate(dateKey);
    setShowAdd(true);
  };

  const checkIn = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, checkIns: t.checkIns + 1 } : t)));
    setStageScene('checkin');
  };

  const finish = (t: Task) => {
    setTasks((prev) =>
      prev.map((x) => (x.id === t.id ? { ...x, status: 'done' as const, completedAt: new Date().toISOString() } : x))
    );
    setStageLine(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
    setStageScene('cheer');
  };

  const restore = (t: Task) => {
    setTasks((prev) =>
      prev.map((x) =>
        x.id === t.id
          ? { ...x, status: 'active' as const, completedAt: null, milestones: computeMilestones(x.title, x.dueDate) }
          : x
      )
    );
    setTab('board');
  };

  const postpone = (id: string) => {
    setStageScene('snooze');
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const d = new Date(t.dueDate + 'T00:00:00');
        d.setDate(d.getDate() + 1);
        const dueDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        return { ...t, dueDate, postponedDate: new Date().toDateString(), milestones: computeMilestones(t.title, dueDate) };
      })
    );
  };

  const sync = (t: Task) => {
    exportTaskToCalendar(t);
  };

  return (
    <div className="min-h-screen bg-cream pb-28 text-charcoal">
      <MoodBoard
        info={mood}
        days={{ overdue: overdueCount, soon: soonCount }}
        muted={voiceMuted}
        onToggleMute={() => {
          const next = !voiceMuted;
          setVoiceMuted(next);
          setVoiceMutedLocal(next);
          if (next) stopCurrentVoice();
        }}
        onPoke={() => setStageScene('poke')}
      />

      <main className="mx-auto max-w-2xl px-4 pt-6">
        {tab === 'board' && (
          <>
            <BigButton onClick={() => setShowAdd(true)} className="mb-6 !py-5 !text-2xl">
              ➕ Add a New Task
            </BigButton>
            <Board
              urgent={urgent}
              steady={steady}
              daysUntil={(t) => daysUntil(t.dueDate)}
              nextLabel={nextLabel}
              onCheckIn={checkIn}
              onSync={setSyncTask}
              onDone={finish}
              onAdd={() => setShowAdd(true)}
            />
          </>
        )}
        {tab === 'calendar' && (
          <MonthCalendar tasks={tasks} onSync={setSyncTask} onDone={finish} onAddForDate={openAddForDate} />
        )}
        {tab === 'trophy' && (
          <Achievements allTasks={tasks} doneTasks={done} onRestore={restore} onImported={() => {}} />
        )}
      </main>

      {/* Bottom 3-tab navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-elmo-pale bg-white/95 backdrop-blur">
        <div className="mx-auto grid max-w-2xl grid-cols-3">
          {(
            [
              ['board', '📋', 'To-Do Board'],
              ['calendar', '🗓️', 'Calendar'],
              ['trophy', '🏆', 'Achievements & Backup'],
            ] as const
          ).map(([key, icon, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex flex-col items-center gap-0.5 py-3 text-base font-bold transition-colors ${
                tab === key ? 'text-elmo' : 'text-charcoal/40'
              }`}
            >
              <span className="text-2xl">{icon}</span>
              {label}
              <span className={`h-1 w-8 rounded-full ${tab === key ? 'bg-elmo' : 'bg-transparent'}`} />
            </button>
          ))}
        </div>
      </nav>

      <AddTaskModal
        show={showAdd}
        onClose={() => {
          setShowAdd(false);
          setPrefillDate('');
        }}
        onSubmit={addTask}
        prefillDate={prefillDate}
      />

      <SyncModal
        task={syncTask && syncTask.status === 'active' ? syncTask : null}
        onClose={() => setSyncTask(null)}
        onSync={sync}
      />

      <DailyReportModal
        tasks={reportOpen ? getUrgentToday(tasks) : []}
        onAck={() => setReportOpen(false)}
        onPostpone={postpone}
        onHurry={() => setStageScene('hurry')}
      />

      <ElmoPopStage
        scene={stageScene}
        muted={voiceMuted}
        lineOverride={stageLine}
        onClose={() => {
          setStageScene(null);
          setStageLine(null);
        }}
      />
    </div>
  );
}

function AddTaskModal({
  show,
  onClose,
  onSubmit,
  prefillDate = '',
}: {
  show: boolean;
  onClose: () => void;
  onSubmit: (input: TaskInput) => void;
  prefillDate?: string;
}) {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(prefillDate);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  // Reset the form on open; prefill due date when entered from a selected calendar day
  useEffect(() => {
    if (show) {
      setTitle('');
      setNote('');
      setError('');
      setDueDate(prefillDate);
    }
  }, [show, prefillDate]);

  const submit = () => {
    if (!title.trim()) {
      setError('Tell Elmo what the task is first!');
      return;
    }
    if (!dueDate) {
      setError('Please pick a final due date.');
      return;
    }
    onSubmit({ title, note, dueDate });
  };

  return (
    <Modal show={show} onClose={onClose}>
      <div className="p-6">
        <h2 className="mb-1 text-center text-2xl font-extrabold text-charcoal">➕ Add a New Task</h2>
        <p className="mb-5 text-center text-base text-charcoal/60">
          Just three fields — Elmo computes every reminder node for you
        </p>
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-lg font-bold">What needs doing? *</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Finish the quarterly report deck"
              className="w-full rounded-2xl border-2 border-elmo-pale bg-white px-4 py-3 text-lg outline-none focus:border-elmo"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-lg font-bold">Final Due Date *</span>
            <input
              type="date"
              value={dueDate}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-2xl border-2 border-elmo-pale bg-white px-4 py-3 text-lg outline-none focus:border-elmo"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-lg font-bold">Notes (optional)</span>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="e.g. Run it by a coworker before sending to the boss"
              className="w-full rounded-2xl border-2 border-elmo-pale bg-white px-4 py-3 text-lg outline-none focus:border-elmo"
            />
          </label>
          {error && <p className="rounded-xl bg-elmo-pale p-3 text-base font-bold text-elmo-deeper">{error}</p>}
          <BigButton onClick={submit} className="!py-5">
            Save & Build My Reminder Plan
          </BigButton>
          <BigButton variant="ghost" onClick={onClose}>
            Cancel
          </BigButton>
        </div>
      </div>
    </Modal>
  );
}
