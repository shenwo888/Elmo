import type { Task } from '../types';
import { Modal, BigButton } from './ui';
import { formatDateCN, daysUntil } from '../lib/taskEngine';

/** 新任务保存成功 + 一键同步日历的弹窗 */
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
          <h2 className="mt-2 text-2xl font-extrabold text-charcoal">任务已保存!</h2>
          <p className="mt-1 text-lg text-charcoal/70">
            Elmo 已经帮你把「{task.title}」拆成了 {task.milestones.length} 个提醒节点:
          </p>
        </div>
        <ul className="mb-5 space-y-2">
          {task.milestones.map((m) => (
            <li key={m.id} className="rounded-2xl bg-elmo-mist px-4 py-3">
              <p className="text-base font-bold text-charcoal">
                📅 {formatDateCN(m.date)} {m.time}
              </p>
              <p className="text-base text-charcoal/70">{m.label}</p>
            </li>
          ))}
        </ul>
        <div className="space-y-2">
          <BigButton onClick={() => onSync(task)} className="!text-2xl !py-5 animate-breathe">
            📅 一键添加到 Apple 日历(开启锁屏闹钟)
          </BigButton>
          <BigButton variant="ghost" onClick={onClose}>
            稍后再说
          </BigButton>
        </div>
        <p className="mt-3 text-center text-sm text-charcoal/50">
          点击后 iPhone 会弹出系统日历确认页,点"全部添加"即可。每个提醒都会提前 15 分钟和准点各响一次铃。
        </p>
      </div>
    </Modal>
  );
}

/** 每日首次打开的《Elmo 今日工作通报》 */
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
          <h2 className="mt-2 text-2xl font-extrabold text-charcoal">Elmo 今日工作通报</h2>
        </div>
        <ul className="mb-5 space-y-3">
          {tasks.map((t) => {
            const d = daysUntil(t.dueDate);
            const tone =
              d < 0 ? 'bg-elmo text-white' : 'bg-sunshine-pale text-charcoal';
            return (
              <li key={t.id} className={`rounded-2xl p-4 ${tone}`}>
                <p className="text-lg font-bold">{t.title}</p>
                <p className="mt-1 text-base">
                  {d < 0
                    ? `已经超期 ${-d} 天,截止 ${t.dueDate},Elmo 很着急!`
                    : d === 0
                      ? '今天就是截止日,加把劲冲一冲!'
                      : `明天就到期啦(截止 ${t.dueDate}),今天务必推进!`}
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2">
                  <button
                    onClick={onHurry}
                    className="w-full rounded-xl bg-white/90 px-4 py-3 text-base font-bold text-charcoal active:scale-[0.98]"
                  >
                    🔊 听 Elmo 催一催
                  </button>
                  {d < 0 && (
                    <button
                      onClick={() => onPostpone(t.id)}
                      className="w-full rounded-xl bg-white/90 px-4 py-3 text-base font-bold text-charcoal active:scale-[0.98]"
                    >
                      😮‍💨 顺延 1 天(借口:{t.postponedDate ? '已用过,这次真得办了' : '可选搞笑借口'})
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <BigButton onClick={onAck} className="!py-5">
          💪 收到,马上去办
        </BigButton>
      </div>
    </Modal>
  );
}

/** 完成任务时的夸夸弹窗 */
export function PraiseModal({ quote, onClose }: { quote: string | null; onClose: () => void }) {
  if (!quote) return null;
  return (
    <Modal show onClose={onClose}>
      <div className="p-8 text-center">
        <p className="text-6xl">🎉</p>
        <h2 className="mt-3 text-2xl font-extrabold text-charcoal">大功告成!</h2>
        <p className="mt-3 text-lg leading-relaxed text-charcoal/80">{quote}</p>
        <div className="mt-6">
          <BigButton onClick={onClose}>谢谢 Elmo!</BigButton>
        </div>
      </div>
    </Modal>
  );
}
