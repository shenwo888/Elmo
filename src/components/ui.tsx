import { ELMO_AVATAR_URL, ElmoAvatar } from './ElmoAvatar';
import { useEffect, useMemo, useRef } from 'react';

export { ELMO_AVATAR_URL, ElmoAvatar };

/** 全屏五彩纸屑庆祝动画,持续约 3 秒 */
export function Confetti({ show }: { show: boolean }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 80 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        duration: 2 + Math.random() * 1.5,
        size: 8 + Math.random() * 8,
        color: ['#E53935', '#FFB300', '#3E9B4F', '#FF8A3C', '#FFD54F', '#EF5350'][i % 6],
        rotate: Math.random() * 360,
        round: i % 3 === 0,
      })),
    [show]
  );
  if (!show) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="absolute top-[-24px] animate-confetti-fall block"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * (p.round ? 1 : 0.5),
            background: p.color,
            borderRadius: p.round ? '50%' : 2,
            transform: `rotate(${p.rotate}deg)`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

/** 通用弹窗外壳 */
export function Modal({
  show,
  onClose,
  children,
  closeable = true,
}: {
  show: boolean;
  onClose?: () => void;
  children: React.ReactNode;
  closeable?: boolean;
}) {
  useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && closeable) onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [show, closeable, onClose]);

  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
      <div
        className="animate-pop-in w-full sm:max-w-md bg-cream rounded-t-3xl sm:rounded-3xl shadow-pop max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

/** 超大主按钮 */
export function BigButton({
  onClick,
  variant = 'primary',
  children,
  className = '',
  type = 'button',
}: {
  onClick?: () => void;
  variant?: 'primary' | 'sunshine' | 'ghost' | 'moss';
  children: React.ReactNode;
  className?: string;
  type?: 'button' | 'submit';
}) {
  const styles: Record<string, string> = {
    primary: 'bg-elmo text-white shadow-md active:bg-elmo-deeper hover:bg-elmo-dark',
    sunshine: 'bg-sunshine text-charcoal shadow-md active:brightness-90 hover:brightness-105',
    ghost: 'bg-white text-charcoal border-2 border-elmo-pale hover:border-elmo-light',
    moss: 'bg-moss text-white shadow-md active:brightness-90 hover:brightness-105',
  };
  return (
    <button
      type={type}
      onClick={onClick}
      className={`w-full rounded-2xl px-6 py-4 text-lg font-bold transition-all duration-150 active:scale-[0.97] ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

/** 挥舞的 Elmo 小爪印 loading(装饰用) */
export function ElmoWiggle({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-block animate-wiggle ${className}`} aria-hidden>
      🐾
    </span>
  );
}

/** 节流 toast */
export function useToastTimer(cb: () => void, ms: number) {
  const ref = useRef<ReturnType<typeof setTimeout> | null>(null);
  const run = () => {
    if (ref.current) clearTimeout(ref.current);
    ref.current = setTimeout(cb, ms);
  };
  return { run, cancel: () => ref.current && clearTimeout(ref.current) };
}
