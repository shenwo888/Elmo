import { useEffect, useRef, useState } from 'react';
import { ElmoAvatar } from './ElmoAvatar';
import { playElmoVoice, type VoiceScene } from '../utils/elmoVoice';
import { Confetti } from './ui';

/**
 * Swap in a real Elmo photo by dropping an image at public/elmo.png,
 * or editing the URL below. Falls back to the built-in red furry monster SVG if it fails to load.
 */
export const ELMO_IMAGE_URL = '/elmo.png';

const SCENE_SHOW: Record<VoiceScene, { anim: string; lines: string[] }> = {
  poke: {
    anim: 'animate-elmo-poke',
    lines: ['Hee hee, that tickles~', 'Oops, you found me!', 'Elmo is on watch duty, ready for action!'],
  },
  checkin: {
    anim: 'animate-elmo-hop',
    lines: ['Another step forward — great job!', 'Elmo sees you working hard!', "Checked in! Keep this rhythm going!"],
  },
  cheer: {
    anim: 'animate-elmo-cheer',
    lines: ["All done! Elmo is so proud of you!", 'Fantastic! You definitely earned a treat tonight!'],
  },
  hurry: {
    anim: 'animate-elmo-shake',
    lines: ["Deadline's close — Elmo is wringing his paws!", 'Stop scrolling and go peek at your task!', 'Uh oh, move soon or Elmo is going to bounce right off the walls!'],
  },
  snooze: {
    anim: 'animate-elmo-sway',
    lines: ["Fine, fine — Elmo has noted that excuse down", "Promise you'll start tomorrow — pinky swear!", 'Elmo shrugs dramatically… but chooses to believe you'],
  },
};

interface Props {
  scene: VoiceScene | null;
  muted: boolean;
  onClose: () => void;
  /** Override the default random line (e.g. pass a praise quote for the cheer scene) */
  lineOverride?: string | null;
}

export function ElmoPopStage({ scene, muted, onClose, lineOverride }: Props) {
  const figure = scene ? <ElmoStageFigure key={scene} size={150} /> : null;
  if (!scene) return null;
  return <PopStageInner scene={scene} muted={muted} onClose={onClose} figure={figure} lineOverride={lineOverride} />;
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
      later(onClose, 2000);
    } else {
      playElmoVoice(scene, () => later(onClose, 1500));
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
            {scene === 'hurry' ? "⚠️ Elmo's Urgent Bulletin" : "🐾 Elmo's Little Theater"}
          </p>
          <div className="mx-auto mb-4 flex justify-center">
            <div className={show.anim}>{figure}</div>
          </div>
          <p className="mb-5 text-xl font-extrabold leading-relaxed text-charcoal">{line}</p>
          <button
            onClick={onClose}
            className="w-full rounded-2xl bg-elmo px-6 py-4 text-lg font-bold text-white shadow-md transition-transform active:scale-[0.97]"
          >
            Got it!
          </button>
        </div>
      </div>
    </>
  );
}

/** Real photo first, seamless fallback to the built-in SVG illustration */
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
