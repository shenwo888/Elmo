import { useState } from 'react';
import type { MoodInfo } from '../types';
import { ElmoAvatar } from './ElmoAvatar';
import { Volume2, VolumeX } from 'lucide-react';

const POKE_BUBBLES = ['Hee hee, that tickles~', 'Oops, you found me!', 'Elmo is on watch duty!', 'Keep poking and I will start singing!'];

interface Props {
  info: MoodInfo;
  days: { overdue: number; soon: number };
  muted: boolean;
  onToggleMute: () => void;
  onPoke: () => void;
}

export function MoodBoard({ info, days, muted, onToggleMute, onPoke }: Props) {
  const [poked, setPoked] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const moodColor: Record<MoodInfo['mood'], string> = {
    chill: 'from-moss to-elmo-light',
    watching: 'from-sunshine to-elmo-light',
    sweating: 'from-elmo-light to-elmo',
    panic: 'from-elmo to-elmo-deeper',
  };

  const handlePoke = () => {
    onPoke();
    setPoked(true);
    setBubble(POKE_BUBBLES[Math.floor(Math.random() * POKE_BUBBLES.length)]);
    setTimeout(() => setPoked(false), 900);
    setTimeout(() => setBubble(null), 2200);
  };

  return (
    <header className={`bg-gradient-to-b ${moodColor[info.mood]} px-5 pb-6 pt-8 text-white`}>
      <div className="mx-auto flex max-w-2xl items-center gap-4">
        <div className="relative shrink-0">
          <button
            onClick={handlePoke}
            aria-label="Poke Elmo"
            className={`block rounded-full bg-white/25 p-1 shadow-card transition-transform active:scale-90 ${
              poked ? 'animate-bounce' : ''
            }`}
          >
            <ElmoAvatar size={88} mood={info.mood} />
          </button>
          {bubble && (
            <div className="animate-pop-in absolute -top-3 left-full z-10 ml-2 w-max max-w-44 rounded-2xl rounded-bl-none bg-white px-3 py-2 text-sm font-bold text-charcoal shadow-pop">
              {bubble}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold leading-tight drop-shadow-sm">Elmo Task Buddy</h1>
          <p className="mt-1 text-base font-bold text-white/95">
            {info.emoji} {info.title}
          </p>
          <p className="mt-1 text-base leading-snug text-white/90">{info.message}</p>
        </div>
        <button
          onClick={onToggleMute}
          aria-label={muted ? 'Turn voice on' : 'Mute voice'}
          className={`flex shrink-0 flex-col items-center gap-0.5 rounded-2xl bg-white/20 px-3 py-2 text-xs font-bold text-white transition-colors active:scale-95 ${
            muted ? 'opacity-70' : ''
          }`}
        >
          {muted ? <VolumeX size={24} /> : <Volume2 size={24} />}
          {muted ? 'Muted' : 'Voice On'}
        </button>
      </div>
      <div className="mx-auto mt-4 flex max-w-2xl gap-2 text-center text-sm font-bold">
        <span className="flex-1 rounded-full bg-white/20 px-3 py-1">Overdue: {days.overdue}</span>
        <span className="flex-1 rounded-full bg-white/20 px-3 py-1">Due in 3 days: {days.soon}</span>
      </div>
    </header>
  );
}
