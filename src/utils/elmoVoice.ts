/**
 * Elmo 5 场景语音包引擎
 * 播放优先级:用户本地上传音频(内存 base64) > /audio/elmo-<scene>.mp3 > Web Audio 兜底短音效
 */

export type VoiceScene = 'poke' | 'checkin' | 'cheer' | 'hurry' | 'snooze';

export interface VoiceSceneMeta {
  scene: VoiceScene;
  label: string;
  desc: string;
  path: string;
}

export const VOICE_SCENES: VoiceSceneMeta[] = [
  { scene: 'poke', label: 'Poke', desc: 'When you tap the Elmo avatar up top', path: '/audio/elmo-poke.mp3' },
  { scene: 'checkin', label: 'Check-In Cheer', desc: 'When you tap Check In +1', path: '/audio/elmo-checkin.mp3' },
  { scene: 'cheer', label: 'Victory Cheer', desc: 'When a task is All Done!', path: '/audio/elmo-cheer.mp3' },
  { scene: 'hurry', label: 'Hurry-Up Nudge', desc: 'When something is due soon or overdue', path: '/audio/elmo-hurry.mp3' },
  { scene: 'snooze', label: 'Snooze Tease', desc: 'When you snooze with a funny excuse', path: '/audio/elmo-snooze.mp3' },
];

const MUTE_KEY = 'elmo-work-assistant.voiceMuted';

// 用户上传的自定义音频(内存 base64 data URL,刷新后失效,需重新选择)
const customAudio: Partial<Record<VoiceScene, string>> = {};

let currentAudio: HTMLAudioElement | null = null;
let audioCtx: AudioContext | null = null;

export function isVoiceMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setVoiceMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // ignore
  }
  if (muted) stopCurrentVoice();
}

export function setCustomVoice(scene: VoiceScene, dataUrl: string): void {
  customAudio[scene] = dataUrl;
}

export function clearCustomVoice(scene: VoiceScene): void {
  delete customAudio[scene];
}

export function hasCustomVoice(scene: VoiceScene): boolean {
  return !!customAudio[scene];
}

export function stopCurrentVoice(): void {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

/** 兜底轻快短音效:每个场景一组不同的音符小旋律 */
const CHIME_NOTES: Record<VoiceScene, number[]> = {
  poke: [523, 659, 784],
  checkin: [523, 659, 784, 1046],
  cheer: [523, 659, 784, 1046, 1318],
  hurry: [880, 784, 880, 988],
  snooze: [392, 330, 349],
};

function playFallbackChime(scene: VoiceScene): void {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    const ctx = audioCtx;
    const notes = CHIME_NOTES[scene];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + i * 0.13;
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.22, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  } catch {
    // 音效只是锦上添花,任何异常都静默
  }
}

function playSource(src: string, onFail: () => void, onEnded?: () => void): void {
  const audio = new Audio(src);
  currentAudio = audio;
  audio.onended = () => onEnded?.();
  audio.onerror = () => {
    if (currentAudio === audio) currentAudio = null;
    onFail();
  };
  audio.play().catch(() => {
    if (currentAudio === audio) currentAudio = null;
    onFail();
  });
}

/**
 * 播放指定场景语音:
 * 1. 静音状态直接返回
 * 2. 先停掉上一条,防止连点重叠
 * 3. 自定义 base64 > 默认 mp3 > Web Audio 兜底,绝不报错
 */
export function playElmoVoice(scene: VoiceScene, onEnded?: () => void): void {
  if (isVoiceMuted()) return;
  stopCurrentVoice();

  const done = () => onEnded?.();
  const fallback = () => {
    playFallbackChime(scene);
    setTimeout(done, CHIME_NOTES[scene].length * 130 + 400);
  };

  const custom = customAudio[scene];
  if (custom) {
    playSource(custom, fallback, done);
    return;
  }

  const meta = VOICE_SCENES.find((s) => s.scene === scene);
  if (meta) {
    playSource(meta.path, fallback, done);
    return;
  }
  fallback();
}
