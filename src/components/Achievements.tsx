import { useRef, useState } from 'react';
import type { Task } from '../types';
import { BigButton } from './ui';
import { exportJSON, importJSON } from '../lib/storage';
import { formatDateCN } from '../lib/taskEngine';
import {
  VOICE_SCENES,
  playElmoVoice,
  setCustomVoice,
  clearCustomVoice,
  hasCustomVoice,
} from '../utils/elmoVoice';

interface Props {
  allTasks: Task[];
  doneTasks: Task[];
  onRestore: (t: Task) => void;
  onImported: (n: number) => void;
}

export function Achievements({ allTasks, doneTasks, onRestore, onImported }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [customFlags, setCustomFlags] = useState<Record<string, boolean>>({});

  const handleImport = async (file: File | undefined) => {
    if (!file) return;
    const existing: Task[] = [];
    const result = await importJSON(file, existing);
    if (result < 0) {
      setMsg("❌ That doesn't look like an Elmo backup file — try another one?");
    } else if (result === 0) {
      setMsg('Everything in that backup is already here — no new tasks to restore.');
    } else {
      onImported(result);
      existing.forEach(onRestore);
      setMsg(`✅ Restored ${result} task${result === 1 ? '' : 's'} — Elmo put them back on your board!`);
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const handlePickVoice = (scene: string, file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCustomVoice(scene as never, String(reader.result));
      setCustomFlags((prev) => ({ ...prev, [scene]: true }));
      playElmoVoice(scene as never);
    };
    reader.onerror = () => setMsg("That audio file couldn't be read — try another one?");
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white p-6 text-center shadow-card">
        <p className="mb-1 text-5xl">🏆</p>
        <h2 className="text-2xl font-bold text-charcoal">{doneTasks.length} task{doneTasks.length === 1 ? '' : 's'} completed</h2>
        <p className="mt-1 text-base text-charcoal/60">
          {doneTasks.length === 0 ? 'Finish your first task and a little trophy will light up here!' : 'Every trophy is a victory Elmo helped you win!'}
        </p>
      </div>

      {doneTasks.map((t) => (
        <div key={t.id} className="rounded-3xl bg-white p-5 shadow-card">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg font-bold text-charcoal">🏅 {t.title}</h3>
          </div>
          <p className="mt-1 text-base text-charcoal/60">
            Due {t.dueDate}
            {t.completedAt && ` · completed ${formatDateCN(t.completedAt.slice(0, 10))}`}
            {` · ${t.checkIns} check-in${t.checkIns === 1 ? '' : 's'}`}
          </p>
          <div className="mt-3">
            <BigButton variant="ghost" onClick={() => onRestore(t)}>
              ↩️ Bring this task back
            </BigButton>
          </div>
        </div>
      ))}

      {/* Elmo voice pack preview & local testing */}
      <div className="rounded-3xl bg-white p-6 shadow-card">
        <h2 className="mb-1 text-xl font-bold text-charcoal">🔊 Elmo Voice Pack — Preview & Local Testing</h2>
        <p className="mb-4 text-base text-charcoal/60">
          Tap "Preview" to hear each scene, or pick a local audio file (.mp3 / .wav / .ogg) to swap in your own voice and hear it right away.
        </p>
        <p className="mb-4 rounded-2xl bg-sunshine-pale p-3 text-base font-bold leading-relaxed text-charcoal">
          💡 Local audio is for preview in this browser only. Before going live for everyone, drop the 5 mp3 files into
          public/audio/ and the Elmo image into public/elmo.png, then deploy.
        </p>
        <ul className="space-y-3">
          {VOICE_SCENES.map((v) => {
            const custom = customFlags[v.scene] || hasCustomVoice(v.scene);
            return (
              <li key={v.scene} className="rounded-2xl border-2 border-elmo-pale p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-bold text-charcoal">
                      {v.label}
                      {custom && <span className="ml-2 rounded-full bg-moss px-2 py-0.5 text-xs text-white">Using local audio</span>}
                    </p>
                    <p className="text-base text-charcoal/60">{v.desc}</p>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <BigButton variant="sunshine" onClick={() => playElmoVoice(v.scene)}>
                    ▶️ Preview
                  </BigButton>
                  <BigButton
                    variant="ghost"
                    onClick={() => {
                      if (custom) {
                        clearCustomVoice(v.scene);
                        setCustomFlags((prev) => ({ ...prev, [v.scene]: false }));
                      } else {
                        document.getElementById(`voice-file-${v.scene}`)?.click();
                      }
                    }}
                  >
                    {custom ? '🗑️ Reset to default' : '📁 Pick local audio'}
                  </BigButton>
                </div>
                <input
                  id={`voice-file-${v.scene}`}
                  type="file"
                  accept=".mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg"
                  className="hidden"
                  onChange={(e) => {
                    handlePickVoice(v.scene, e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </li>
            );
          })}
        </ul>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-card">
        <h2 className="mb-2 text-xl font-bold text-charcoal">🗄️ Data Backup</h2>
        <p className="mb-4 text-base text-charcoal/60">
          All tasks are stored in this phone's browser. Before switching phones or clearing browser data, export a backup file first.
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <BigButton variant="primary" onClick={() => exportJSON(allTasks)}>
            ⬇️ Export backup file
          </BigButton>
          <BigButton variant="sunshine" onClick={() => fileRef.current?.click()}>
            ⬆️ Import backup file
          </BigButton>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => handleImport(e.target.files?.[0])}
        />
        {msg && <p className="mt-3 rounded-xl bg-elmo-mist p-3 text-base text-charcoal">{msg}</p>}
      </div>
    </div>
  );
}
