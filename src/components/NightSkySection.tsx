import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StarWish } from '../data/customContent';
import { CardShell } from './CardShell';
import { StarSparkleIcon } from './Decorations';

interface NightSkySectionProps {
  starWishes: StarWish[];
  recipientDisplay: string;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onPrev: () => void;
  onNext: () => void;
}

const AMBIENT_STARS = Array.from({ length: 32 }, (_, i) => ({
  id: i,
  x: (i * 37 + 11) % 96 + 2,
  y: (i * 53 + 7) % 92 + 4,
  size: (i % 3) + 1.5,
}));

export function NightSkySection({
  starWishes,
  recipientDisplay,
  isMusicPlaying,
  onToggleMusic,
  onPrev,
  onNext,
}: NightSkySectionProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [tappedMap, setTappedMap] = useState<Record<string, boolean>>({});
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!autoPlay || starWishes.length <= 1) return;
    const timer = window.setInterval(() => {
      setSelectedIndex((prev) => (prev + 1) % starWishes.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [autoPlay, starWishes.length]);

  const activeWish = starWishes[selectedIndex] ?? starWishes[0];
  const nextUntappedStar = starWishes.find((s) => !tappedMap[s.id]);
  const tappedCount = starWishes.filter((s) => tappedMap[s.id]).length;
  const remainingCount = starWishes.length - tappedCount;
  const allStarsTapped = !nextUntappedStar;

  const handleStarClick = (idx: number, id: string) => {
    setAutoPlay(false);
    setSelectedIndex(idx);
    setTappedMap((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <CardShell
      title="Starry Wishes"
      onPrev={onPrev}
      onNext={onNext}
      darkTheme
      isMusicPlaying={isMusicPlaying}
      onToggleMusic={onToggleMusic}
      nextDisabled={!allStarsTapped}
      nextHint={
        nextUntappedStar
          ? `Tap the pulsing golden '${nextUntappedStar.label}' (${remainingCount} left) ↑`
          : undefined
      }
      readyHint="Heart constellation lit! Tap 'Next' below ↓"
    >
      <div className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 overflow-hidden">
        <div className="text-center shrink-0">
          <p className="text-xs font-medium text-[#F8CEDE]/85">
            A Heart Made of Stars for {recipientDisplay}
          </p>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#FFFBF7] mt-0.5 text-balance">
            Every Star Forms My Heart for You
          </h3>
        </div>

        {/* Interactive Night Sky Heart Constellation */}
        <div className="flex-1 min-h-0 w-full max-w-3xl mx-auto rounded-3xl bg-gradient-to-b from-[#1D0610] via-[#2B0A18] to-[#3B0D1D] border border-[#C58B7B]/40 relative overflow-hidden shadow-2xl flex items-center justify-center p-2">
          {AMBIENT_STARS.map((st) => (
            <span
              key={st.id}
              style={{
                left: `${st.x}%`,
                top: `${st.y}%`,
                width: `${st.size}px`,
                height: `${st.size}px`,
              }}
              className="absolute rounded-full bg-[#FFF4E8]/45 pointer-events-none"
              aria-hidden="true"
            />
          ))}

          {/* Centered 1:1 square stage so heart proportions never stretch on wide screens */}
          <div className="relative h-full max-h-full aspect-square max-w-full">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="xMidYMid meet"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="heartSkyGlow" cx="50%" cy="46%" r="50%">
                  <stop
                    offset="0%"
                    stopColor="#C81E4A"
                    stopOpacity={allStarsTapped ? '0.42' : `${0.12 + (tappedCount / starWishes.length) * 0.24}`}
                  />
                  <stop offset="100%" stopColor="#C81E4A" stopOpacity="0" />
                </radialGradient>
              </defs>

              <path
                d="M 50 29 C 56 18, 63 15, 68 16 C 78 18, 86 24, 86 32 C 86 43, 79 51, 74 58 C 67 68, 57 78, 50 85 C 43 78, 33 68, 26 58 C 21 51, 14 43, 14 32 C 14 24, 22 18, 32 16 C 37 15, 44 18, 50 29 Z"
                fill="url(#heartSkyGlow)"
                stroke={allStarsTapped ? 'rgba(255, 214, 165, 0.85)' : 'rgba(248, 206, 222, 0.58)'}
                strokeWidth={allStarsTapped ? '0.95' : '0.7'}
                strokeDasharray={allStarsTapped ? undefined : '1.8 1.2'}
              />
            </svg>

            {starWishes.map((star, idx) => {
              const isSelected = idx === selectedIndex;
              const isTapped = !!tappedMap[star.id];
              const isNextStar = nextUntappedStar?.id === star.id;
              return (
                <button
                  key={star.id}
                  type="button"
                  onClick={() => handleStarClick(idx, star.id)}
                  style={{ left: `${star.xPct}%`, top: `${star.yPct}%` }}
                  aria-label={`Read wish from ${star.label}`}
                  className="absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8CEDE] rounded-full"
                >
                  <motion.span
                    animate={{
                      scale: isNextStar ? [1.15, 1.35, 1.15] : isSelected ? 1.2 : 1,
                    }}
                    transition={{ duration: 1.4, repeat: isNextStar ? Infinity : 0 }}
                    className={`flex items-center justify-center rounded-full transition-all ${
                      isNextStar
                        ? 'tap-spotlight-dark w-9 h-9 bg-[#C81E4A]/70'
                        : isTapped
                        ? 'w-7 h-7 bg-[#FFD6A5]/28 shadow-[0_0_14px_rgba(255,214,165,0.7)]'
                        : 'w-6 h-6 hover:scale-110'
                    }`}
                  >
                    <StarSparkleIcon
                      className={isNextStar || isTapped ? 'w-4 h-4' : 'w-3.5 h-3.5'}
                      color={isTapped || isNextStar ? '#FFD6A5' : '#F8CEDE'}
                    />
                  </motion.span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Star Wish Display */}
        <div className="shrink-0 w-full max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeWish.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.24 }}
              className="rounded-2xl bg-[#4A0E22]/85 border border-[#C58B7B]/35 px-5 py-3 text-center shadow-lg"
            >
              <p className="text-[11px] font-medium text-[#FFD6A5] tracking-wide">
                {activeWish.label}
              </p>
              <p className="font-display italic text-base sm:text-xl text-[#FFFBF7] mt-0.5 leading-snug">
                &ldquo;{activeWish.wish}&rdquo;
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </CardShell>
  );
}
