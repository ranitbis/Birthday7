import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check } from 'lucide-react';
import { MilestoneItem } from '../data/customContent';
import { CardShell } from './CardShell';
import { MiniRoseIcon, SilkBowIcon, StarSparkleIcon } from './Decorations';

interface MilestonesSectionProps {
  milestones: MilestoneItem[];
  recipientDisplay: string;
  senderName: string;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function MilestonesSection({
  milestones,
  recipientDisplay,
  senderName,
  isMusicPlaying,
  onToggleMusic,
  onPrev,
  onNext,
}: MilestonesSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [clickedIds, setClickedIds] = useState<Record<string, boolean>>(() =>
    milestones[0] ? { [milestones[0].id]: true } : {}
  );

  useEffect(() => {
    if (isPaused || milestones.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((idx) => (idx + 1) % milestones.length);
    }, 4400);
    return () => window.clearInterval(timer);
  }, [isPaused, milestones.length]);

  const current = milestones[activeIndex] ?? milestones[0];
  const nextUnclicked = milestones.find((m) => !clickedIds[m.id]);
  const allClicked = !nextUnclicked;

  const handleSelectChapter = (idx: number, id: string) => {
    setIsPaused(true);
    setActiveIndex(idx);
    setClickedIds((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <CardShell
      title="Our Milestones"
      onPrev={onPrev}
      onNext={onNext}
      isMusicPlaying={isMusicPlaying}
      onToggleMusic={onToggleMusic}
      nextDisabled={!allClicked}
      nextHint={
        nextUnclicked
          ? `Tap the glowing '${nextUnclicked.dateText}' chapter above ↑`
          : undefined
      }
      readyHint="All chapters read! Now tap 'Next' below ↓"
    >
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 overflow-hidden">
        <div className="text-center shrink-0">
          <p className="text-xs font-medium text-[#9C576B]">
            {senderName} <span aria-hidden="true">·</span> {recipientDisplay}
          </p>
          <h3 className="font-display text-2xl sm:text-4xl font-semibold text-[#5E132B] mt-0.5 text-balance">
            Moments That Made Us Forever
          </h3>
        </div>

        {/* Clean Chapter Segmented Selector */}
        <div className="shrink-0 flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-2xl bg-[#FCE7EF]/75 border border-[#C58B7B]/25">
          {milestones.map((item, idx) => {
            const visited = !!clickedIds[item.id];
            const isNextTarget = nextUnclicked?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectChapter(idx, item.id)}
                className={`min-h-[38px] px-3 sm:px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap ${
                  isNextTarget ? 'tap-spotlight bg-[#FFFBF7] text-[#C81E4A]' : ''
                } ${
                  !isNextTarget && idx === activeIndex
                    ? 'bg-[#FFFBF7] text-[#5E132B] shadow-sm'
                    : !isNextTarget
                    ? 'text-[#7A3B4E] hover:text-[#5E132B]'
                    : ''
                }`}
              >
                {visited && <Check className="w-3 h-3 text-[#C81E4A]" />}
                <span>{item.dateText}</span>
              </button>
            );
          })}
        </div>

        {/* Luxury Editorial Milestone Frame */}
        <div className="w-full max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.article
              key={current.id}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-3xl bg-[#FFFDFB] border border-[#C58B7B]/40 p-6 sm:p-10 text-center shadow-[0_20px_50px_-20px_rgba(94,19,43,0.22)] relative overflow-hidden"
            >
              <div
                className="pointer-events-none absolute inset-3 rounded-2xl border border-[#C58B7B]/18"
                aria-hidden="true"
              />
              <StarSparkleIcon className="w-4 h-4 absolute top-6 left-6 opacity-60" color="#C58B7B" />
              <MiniRoseIcon className="w-6 h-6 absolute bottom-6 right-6 opacity-60" />

              <SilkBowIcon className="w-10 h-8 mx-auto mb-3" />

              <p className="text-xs font-medium text-[#C81E4A] tracking-wide">
                {current.label} <span aria-hidden="true">·</span> {current.dateText}
              </p>

              <h4 className="font-display text-2xl sm:text-4xl font-semibold text-[#5E132B] mt-2 text-balance">
                {current.title}
              </h4>

              <p className="mt-4 font-display italic text-lg sm:text-2xl text-[#6D2E42] leading-relaxed max-w-lg mx-auto">
                &ldquo;{current.note}&rdquo;
              </p>
            </motion.article>
          </AnimatePresence>
        </div>
      </div>
    </CardShell>
  );
}
