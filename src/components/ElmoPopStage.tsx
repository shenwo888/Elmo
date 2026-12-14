import { useEffect, useRef, useState } from 'react';
import { ElmoAvatar } from './ElmoAvatar';
import { playElmoVoice, type VoiceScene } from '../utils/elmoVoice';
import { Confetti } from './ui';

/**
 * 替换真实 Elmo 图片:把图片放到 public/elmo.png 即可,
 * 或直接改这里的链接。加载失败自动回退到内置红色小怪兽 SVG,绝不破图。
 */
export const ELMO_IMAGE_URL = '/elmo.png';

const SCENE_SHOW: Record<VoiceScene, { anim: string; lines: string[] }> = {
  poke: {
    anim: 'animate-elmo-poke',
    lines: ['嘿嘿,好痒好痒~', '再戳就要唱歌啦!', 'Elmo 元气满满,随时待命!'],
  },
  checkin: {
    anim: 'animate-elmo-hop',
    lines: ['又推进一步,真棒!', 'Elmo 看到你努力啦!', '打卡成功,继续保持这个节奏!'],
  },
  cheer: {
    anim: 'animate-elmo-cheer',
    lines: ['大功告成!Elmo 为你骄傲!', '太漂亮啦!今晚必须加个鸡腿!'],
  },
  hurry: {
    anim: 'animate-elmo-shake',
    lines: ['快到截止日啦,Elmo 搓手手中!', '别刷手机啦,快去瞅一眼任务!', '大事不妙,再不动手 Elmo 要跳起来了!'],
  },
  snooze: {
    anim: 'animate-elmo-sway',
    lines: ['好吧好吧,这个借口 Elmo 记下了', '明天一定要动手哦,拉钩!', 'Elmo 无奈摊手,但还是选择相信你'],
  },
};

interface Props {
  scene: VoiceScene | null;
  muted: boolean;
  onClose: () => void;
  /** 覆盖默认随机台词(如完成时传入随机夸夸语录) */
  lineOverride?: string | null;
}

export function ElmoPopStage({ scene, muted, onClose, lineOverride }: Props) {
  // 用 key 重置图片回退状态:每次新演出都重新尝试真实图片
  const figure = scene ? <ElmoStageFigure key={scene} size={150} /> : null;
  if (!scene) return null;
  return (
    <PopStageInner scene={scene} muted={muted} onClose={onClose} figure={figure} lineOverride={lineOverride} />
  );
}

function PopStageInner({
  scene,
  muted,
  onClose,
  figure,
  lineOverride,
}: {
  scene: VoiceScene;
  muted: boolean;
  onClose: () => void;
  figure: React.ReactNode;
  lineOverride?: string | null;
}) {
  const show = SCENE_SHOW[scene];
  const [line, setLine] = useState(() => lineOverride ?? show.lines[Math.floor(Math.random() * show.lines.length)]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    setLine(lineOverride ?? show.lines[Math.floor(Math.random() * show.lines.length)]);
    const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));
    if (muted) {
      // 静音:不发声,但动画和台词照常,稍后自动收起
      later(onClose, 2000);
    } else {
      playElmoVoice(scene, () => later(onClose, 1500));
      // 保险丝:语音事件异常时也保证浮层不会永久卡住
      later(onClose, 10000);
    }
    const list = timers.current;
    return () => list.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, lineOverride]);

  return (
    <>
      {scene === 'cheer' && <Confetti show />}
      <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/55 p-4" onClick={onClose}>
        <div
          className="animate-pop-in w-full max-w-sm rounded-3xl bg-cream p-6 text-center shadow-pop"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="mb-1 text-sm font-bold text-elmo">
            {scene === 'hurry' ? '⚠️ Elmo 紧急通报' : '🐾 Elmo 小剧场'}
          </p>
          <div className="mx-auto mb-4 flex justify-center">
            <div className={show.anim}>{figure}</div>
          </div>
          <p className="mb-5 text-xl font-extrabold leading-relaxed text-charcoal">{line}</p>
          <button
            onClick={onClose}
            className="w-full rounded-2xl bg-elmo px-6 py-4 text-lg font-bold text-white shadow-md transition-transform active:scale-[0.97]"
          >
            知道了
          </button>
        </div>
      </div>
    </>
  );
}

/** 真实图片优先,加载失败无缝回退到内置 SVG 插画 */
function ElmoStageFigure({ size }: { size: number }) {
  const [failed, setFailed] = useState(false);
  if (failed || !ELMO_IMAGE_URL) {
    return (
      <div className="overflow-hidden rounded-2xl shadow-card">
        <ElmoAvatar size={size} mood="chill" />
      </div>
    );
  }
  return (
    <img
      src={ELMO_IMAGE_URL}
      alt="Elmo"
      width={size}
      height={size}
      onError={() => setFailed(true)}
      className="rounded-2xl object-cover shadow-card"
      style={{ width: size, height: size }}
    />
  );
}
