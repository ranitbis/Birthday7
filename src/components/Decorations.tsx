import { motion } from 'motion/react';

export function SilkBowIcon({
  className = 'w-6 h-6',
  color = '#C81E4A',
  accent = '#F8CEDE',
}: {
  className?: string;
  color?: string;
  accent?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M22 17C16 10 6 6 4 12C2 18 10 24 21 19"
        fill={accent}
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M26 17C32 10 42 6 44 12C46 18 38 24 27 19"
        fill={accent}
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 20L13 32L18 29L22 21"
        fill={accent}
        stroke={color}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M27 20L35 32L30 29L26 21"
        fill={accent}
        stroke={color}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="20"
        y="14"
        width="8"
        height="7"
        rx="3.5"
        fill={color}
      />
    </svg>
  );
}

export function StarSparkleIcon({
  className = 'w-4 h-4',
  color = '#C58B7B',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={color}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z" />
    </svg>
  );
}

export function MiniRoseIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 20V29"
        stroke="#6B7F5E"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M16 25C12.5 25 10.5 22.5 11 20.5C13.5 20.5 15.5 22.5 16 25Z"
        fill="#8CA27B"
      />
      <circle cx="16" cy="12.5" r="7.5" fill="#F8CEDE" stroke="#C81E4A" strokeWidth="1.5" />
      <path
        d="M12.5 11.5C12.5 9.5 14.5 8.5 16.5 9.2C18.5 9.9 19 12.2 17.5 13.8C16 15.4 13 15 12 13"
        stroke="#C81E4A"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FloatingHeartsBurst({
  triggerKey,
  count = 10,
}: {
  triggerKey: number;
  count?: number;
}) {
  if (triggerKey <= 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => {
        const leftPct = 15 + ((idx * 73) % 70);
        const delay = (idx % 5) * 0.08;
        const driftX = (idx % 2 === 0 ? 1 : -1) * (18 + (idx % 4) * 10);
        const size = 14 + (idx % 3) * 6;
        return (
          <motion.div
            key={`${triggerKey}-${idx}`}
            initial={{ opacity: 0, y: '72vh', x: `${leftPct}vw`, scale: 0.6 }}
            animate={{
              opacity: [0, 1, 1, 0],
              y: ['72vh', '38vh', '16vh'],
              x: [`${leftPct}vw`, `calc(${leftPct}vw + ${driftX}px)`],
              scale: [0.6, 1.15, 0.9],
            }}
            transition={{ duration: 2.1, delay, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-0 left-0"
          >
            <svg
              width={size}
              height={size}
              viewBox="0 0 24 24"
              fill={idx % 2 === 0 ? '#C81E4A' : '#E87A98'}
            >
              <path d="M12 21.35L10.55 20.03C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5C22 12.28 18.6 15.36 13.45 20.04L12 21.35Z" />
            </svg>
          </motion.div>
        );
      })}
    </div>
  );
}

export function FloatingEmojiBurst({
  triggerKey,
  mood,
  count = 14,
}: {
  triggerKey: number;
  mood: 'happy' | 'sad';
  count?: number;
}) {
  if (triggerKey <= 0) return null;

  const palette =
    mood === 'happy'
      ? ['🥰', '😍', '🥳', '❤️', '💖', '✨']
      : ['😭', '😢', '🥺', '💔'];

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => {
        const leftPct = 10 + ((idx * 67) % 80);
        const delay = (idx % 5) * 0.07;
        const driftX = (idx % 2 === 0 ? 1 : -1) * (16 + (idx % 4) * 9);
        const sizePx = 22 + (idx % 3) * 6;
        const emoji = palette[idx % palette.length];
        return (
          <motion.div
            key={`${mood}-${triggerKey}-${idx}`}
            initial={{ opacity: 0, y: '74vh', x: `${leftPct}vw`, scale: 0.6 }}
            animate={{
              opacity: [0, 1, 1, 0],
              y: ['74vh', '40vh', '14vh'],
              x: [`${leftPct}vw`, `calc(${leftPct}vw + ${driftX}px)`],
              scale: [0.65, 1.2, 0.95],
              rotate: mood === 'happy' ? [0, -10, 10, 0] : [0, -6, 6, 0],
            }}
            transition={{ duration: 2.1, delay, ease: [0.16, 1, 0.3, 1] }}
            style={{ fontSize: `${sizePx}px` }}
            className="absolute top-0 left-0 leading-none select-none drop-shadow-sm"
          >
            {emoji}
          </motion.div>
        );
      })}
    </div>
  );
}

export function ResilientArtImage({
  src,
  alt,
  className = '',
  fit = 'cover',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fit?: 'cover' | 'contain';
  fallbackTitle?: string;
}) {
  return (
    <div className="relative w-full h-full bg-gradient-to-br from-[#FFF5F7] via-[#FCE7EF] to-[#F7D7E3] overflow-hidden">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        className={`w-full h-full ${fit === 'contain' ? 'object-contain' : 'object-cover'} ${className}`}
        onError={(e) => {
          const target = e.currentTarget;
          target.style.display = 'none';
          const fallback = target.nextElementSibling as HTMLElement | null;
          if (fallback) fallback.style.display = 'flex';
        }}
      />
      <div
        className="hidden absolute inset-0 flex-col items-center justify-center p-4 text-center"
        aria-hidden="true"
      >
        <SilkBowIcon className="w-10 h-10 mb-2" />
        {fallbackTitle && (
          <span className="font-display text-sm text-[#5E132B]">{fallbackTitle}</span>
        )}
      </div>
    </div>
  );
}
