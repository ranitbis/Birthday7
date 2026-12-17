import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, Heart, Check } from 'lucide-react';
import { MemoryItem } from '../data/customContent';
import { CardShell } from './CardShell';
import { SilkBowIcon, FloatingHeartsBurst } from './Decorations';

interface MemoryCollageSectionProps {
  memories: MemoryItem[];
  recipientDisplay: string;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onPrev: () => void;
  onNext: () => void;
}

const SLIDE_GRADIENTS: Record<MemoryItem['themeColor'], string> = {
  blush: 'from-[#FFF5F7] via-[#FCE7EF] to-[#F7D7E3]',
  cream: 'from-[#FFFDF9] via-[#FAF0E6] to-[#F4E1D2]',
  rose: 'from-[#FFF3F5] via-[#F9DBE3] to-[#ECC4D0]',
  burgundy: 'from-[#5E132B] via-[#741835] to-[#4A0E22]',
};

export function MemoryCollageSection({
  memories,
  recipientDisplay,
  isMusicPlaying,
  onToggleMusic,
  onPrev,
  onNext,
}: MemoryCollageSectionProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [toggledPlay, setToggledPlay] = useState(false);
  const [lovedSlideshow, setLovedSlideshow] = useState(false);
  const [heartBurst, setHeartBurst] = useState(0);

  useEffect(() => {
    if (!playing || memories.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIdx((i) => (i + 1) % memories.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [playing, memories.length]);

  const active = memories[slideIdx] ?? memories[0];
  const isDark = !active.imageUrl && active.themeColor === 'burgundy';
  const canProceed = lovedSlideshow && toggledPlay;

  const slideshowHint = !toggledPlay
    ? `Step 1: Tap the glowing '${playing ? 'Pause' : 'Play'}' button above ↑`
    : 'Step 2: Tap the glowing "Love Slideshow" button above ↑';

  return (
    <CardShell
      title="Memory Slideshow"
      onPrev={onPrev}
      onNext={onNext}
      isMusicPlaying={isMusicPlaying}
      onToggleMusic={onToggleMusic}
      nextDisabled={!canProceed}
      nextHint={slideshowHint}
      readyHint="Slideshow loved! Tap 'Next' below ↓"
    >
      <FloatingHeartsBurst triggerKey={heartBurst} count={12} />

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-2.5 overflow-hidden">
        <div className="text-center shrink-0">
          <p className="text-xs font-medium text-[#9C576B]">
            Automated Tribute for {recipientDisplay}
          </p>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#5E132B]">
            Every Frame Tells Our Love Story
          </h3>
        </div>

        <div className="w-full max-w-2xl rounded-3xl bg-[#FFFDFB] border border-[#C58B7B]/40 p-3 sm:p-4 shadow-[0_22px_55px_-22px_rgba(94,19,43,0.24)] flex flex-col gap-3">
          <div className="relative h-[36dvh] sm:h-[42dvh] max-h-[350px] w-full rounded-2xl overflow-hidden bg-[#FCE7EF]">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="w-full h-full"
              >
                {active.imageUrl ? (
                  <div className="w-full h-full bg-gradient-to-br from-[#3B0D1D] via-[#4E1126] to-[#270813] flex items-center justify-center">
                    <img
                      src={active.imageUrl}
                      alt={active.title}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full ${
                        active.isPortrait ? 'object-contain' : 'object-cover'
                      } ${active.imagePosition ?? 'object-[50%_28%]'}`}
                    />
                  </div>
                ) : (
                  <div
                    className={`w-full h-full bg-gradient-to-br ${SLIDE_GRADIENTS[active.themeColor]} flex flex-col items-center justify-center p-6 text-center`}
                  >
                    <SilkBowIcon
                      className="w-12 h-10 mb-3"
                      color={isDark ? '#F8CEDE' : '#C81E4A'}
                      accent={isDark ? '#C81E4A' : '#FFFBF7'}
                    />
                    <span
                      className={`font-display text-2xl sm:text-3xl font-semibold ${
                        isDark ? 'text-[#FFFBF7]' : 'text-[#5E132B]'
                      }`}
                    >
                      {active.title}
                    </span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#270813]/85 via-[#270813]/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white">
              <p className="font-display text-xl sm:text-2xl font-semibold leading-tight">
                {active.title}
              </p>
              <p className="text-xs sm:text-sm text-[#FCE7EF]/90 line-clamp-2 mt-0.5">
                {active.story}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={() => {
                setPlaying((p) => !p);
                setToggledPlay(true);
              }}
              className={`min-h-[40px] px-3.5 rounded-xl bg-[#FCE7EF] hover:bg-[#F8CEDE] text-[#5E132B] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                !toggledPlay ? 'tap-spotlight' : ''
              }`}
            >
              {toggledPlay && <Check className="w-3.5 h-3.5 text-[#C81E4A]" />}
              {playing ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#C81E4A]" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#C81E4A]" />
                  <span>Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={lovedSlideshow}
              onClick={() => {
                setLovedSlideshow(true);
                setHeartBurst((b) => b + 1);
              }}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                toggledPlay && !lovedSlideshow ? 'tap-spotlight' : ''
              } ${
                lovedSlideshow
                  ? 'bg-[#FCE7EF] text-[#5E132B] border border-[#C81E4A]/40 cursor-default'
                  : 'bg-[#C81E4A] hover:bg-[#A11539] text-white'
              }`}
            >
              {lovedSlideshow ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#C81E4A]" />
                  <span>Loved Tribute</span>
                </>
              ) : (
                <>
                  <Heart className="w-3.5 h-3.5 fill-current" />
                  <span>Love Slideshow</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </CardShell>
  );
}
