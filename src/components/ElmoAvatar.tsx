/**
 * 替换真实头像:把图片链接填到 ELMO_AVATAR_URL 即可,
 * 例如 'https://xxx/elmo.jpg'。留空则使用内置红色毛绒小怪兽 SVG 插画。
 */
export const ELMO_AVATAR_URL = '';

export function ElmoAvatar({ size = 96, mood = 'chill' }: { size?: number; mood?: string }) {
  if (ELMO_AVATAR_URL) {
    return (
      <img
        src={ELMO_AVATAR_URL}
        alt="Elmo"
        width={size}
        height={size}
        className="rounded-full object-cover shadow-card"
        style={{ width: size, height: size }}
      />
    );
  }
  return <ElmoSvgAvatar size={size} mood={mood} />;
}

/** 内置插画:红色毛绒大眼睛 + 橙鼻子小怪兽,表情随情绪变化 */
function ElmoSvgAvatar({ size, mood }: { size: number; mood: string }) {
  const panicking = mood === 'panic';
  const sweating = mood === 'sweating';
  const mouth = panicking
    ? 'M96 148 Q140 196 184 148 Q140 168 96 148 Z'
    : sweating
      ? 'M96 150 Q140 172 184 150'
      : 'M96 148 Q140 192 184 148 Q140 168 96 148 Z';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 280 280"
      role="img"
      aria-label="Elmo the furry monster"
      className={panicking ? 'animate-wiggle' : 'animate-breathe'}
    >
      <defs>
        <radialGradient id="elmoFur" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#FF6F5E" />
          <stop offset="100%" stopColor="#E53935" />
        </radialGradient>
      </defs>
      {/* 毛绒身形 */}
      <circle cx="140" cy="140" r="118" fill="url(#elmoFur)" />
      <circle cx="140" cy="140" r="118" fill="none" stroke="#C62828" strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" />
      {/* 大眼睛 */}
      <circle cx="96" cy="104" r="38" fill="#FFFFFF" />
      <circle cx="184" cy="104" r="38" fill="#FFFFFF" />
      <circle cx={panicking ? 96 : 102} cy={panicking ? 112 : 108} r={panicking ? 15 : 17} fill="#1C1C1C" />
      <circle cx={panicking ? 184 : 178} cy={panicking ? 112 : 108} r={panicking ? 15 : 17} fill="#1C1C1C" />
      <circle cx="108" cy="100" r="6" fill="#FFF" />
      <circle cx="190" cy="100" r="6" fill="#FFF" />
      {/* 橙鼻子 */}
      <ellipse cx="140" cy="148" rx="26" ry="19" fill="#FF8A3C" />
      <ellipse cx="132" cy="142" rx="8" ry="5" fill="#FFB27A" opacity="0.8" />
      {/* 嘴 */}
      <path d={mouth} fill="#7A1210" stroke="none" />
      {/* 擦汗汗滴 */}
      {sweating && <path d="M214 74 q10 16 0 22 q-10 -6 0 -22" fill="#7EC8F5" stroke="#4AA3DF" strokeWidth="2" />}
      {/* 抱头小手 */}
      {panicking && (
        <>
          <circle cx="52" cy="70" r="20" fill="#E53935" stroke="#C62828" strokeWidth="3" />
          <circle cx="228" cy="70" r="20" fill="#E53935" stroke="#C62828" strokeWidth="3" />
        </>
      )}
    </svg>
  );
}
