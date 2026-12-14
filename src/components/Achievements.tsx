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
      setMsg('❌ 这个文件不是 Elmo 的备份,换一个试试?');
    } else if (result === 0) {
      setMsg('备份里的任务都已经在这里啦,没有需要导入的新任务。');
    } else {
      onImported(result);
      existing.forEach(onRestore);
      setMsg(`✅ 成功找回 ${result} 个任务,Elmo 帮你放回看板了!`);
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
    reader.onerror = () => setMsg('这个音频文件读不出来,换一个试试?');
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white p-6 text-center shadow-card">
        <p className="mb-1 text-5xl">🏆</p>
        <h2 className="text-2xl font-bold text-charcoal">已完成 {doneTasks.length} 个任务</h2>
        <p className="mt-1 text-base text-charcoal/60">
          {doneTasks.length === 0 ? '完成第一个任务后,这里会亮起小奖杯!' : '每一面奖杯都是 Elmo 陪你打下的江山!'}
        </p>
      </div>

      {doneTasks.map((t) => (
        <div key={t.id} className="rounded-3xl bg-white p-5 shadow-card">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg font-bold text-charcoal">🏅 {t.title}</h3>
          </div>
          <p className="mt-1 text-base text-charcoal/60">
            截止 {t.dueDate}
            {t.completedAt && ` · ${formatDateCN(t.completedAt.slice(0, 10))}完成`}
            {` · 推进打卡 ${t.checkIns} 次`}
          </p>
          <div className="mt-3">
            <BigButton variant="ghost" onClick={() => onRestore(t)}>
              ↩️ 找回这个任务
            </BigButton>
          </div>
        </div>
      ))}

      {/* Elmo 语音包试听与本地测试 */}
      <div className="rounded-3xl bg-white p-6 shadow-card">
        <h2 className="mb-1 text-xl font-bold text-charcoal">🔊 Elmo 语音包试听与本地测试</h2>
        <p className="mb-4 text-base text-charcoal/60">
          每个场景可以点「试听」直接播放;想用自己生成的语音,选本地音频文件(.mp3 / .wav / .ogg)即可替换并立刻试听。
        </p>
        <p className="mb-4 rounded-2xl bg-sunshine-pale p-3 text-base font-bold leading-relaxed text-charcoal">
          💡 本地音频仅作当前浏览器本机试听测试;正式上线前请将 5 个 mp3 放入 public/audio/、Elmo 图片放入
          public/elmo.png 后再部署。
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
                      {custom && <span className="ml-2 rounded-full bg-moss px-2 py-0.5 text-xs text-white">已用本地音频</span>}
                    </p>
                    <p className="text-base text-charcoal/60">{v.desc}</p>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <BigButton variant="sunshine" onClick={() => playElmoVoice(v.scene)}>
                    ▶️ 试听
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
                    {custom ? '🗑️ 恢复默认' : '📁 选本地音频测试'}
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
        <h2 className="mb-2 text-xl font-bold text-charcoal">🗄️ 数据备份</h2>
        <p className="mb-4 text-base text-charcoal/60">
          所有任务都保存在这台手机的浏览器里。换手机或清理浏览器前,记得先导出备份文件哦。
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <BigButton variant="primary" onClick={() => exportJSON(allTasks)}>
            ⬇️ 导出备份文件
          </BigButton>
          <BigButton variant="sunshine" onClick={() => fileRef.current?.click()}>
            ⬆️ 导入备份文件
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
