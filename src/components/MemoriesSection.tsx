import { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, Check } from 'lucide-react';
import { MemoryItem } from '../data/customContent';
import { CardShell } from './CardShell';
import { SilkBowIcon, FloatingHeartsBurst } from './Decorations';

interface MemoriesSectionProps {
  memory: MemoryItem;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onPrev: () => void;
  onNext: () => void;
}

const THEME_GRADIENTS: Record<MemoryItem['themeColor'], string> = {
  blush: 'from-[#FFF5F7] via-[#FCE7EF] to-[#F7D7E3]',
  cream: 'from-[#FFFDF9] via-[#FAF0E6] to-[#F4E1D2]',
  rose: 'from-[#FFF3F5] via-[#F9DBE3] to-[#ECC4D0]',
  burgundy: 'from-[#5E132B] via-[#741835] to-[#4A0E22]',
};

export function MemoriesSection({
  memory,
  isMusicPlaying,
  onToggleMusic,
  onPrev,
  onNext,
}: MemoriesSectionProps) {
  const [cherished, setCherished] = useState(false);
  const [heartBurst, setHeartBurst] = useState(0);
  const isDarkFallback = !memory.imageUrl && memory.themeColor === 'burgundy';

  const handleCherish = () => {
    setCherished(true);
    setHeartBurst((b) => b + 1);
  };

  return (
    <CardShell
      title="Our Memories"
      onPrev={onPrev}
      onNext={onNext}
      isMusicPlaying={isMusicPlaying}
      onToggleMusic={onToggleMusic}
      nextDisabled={!cherished}
      nextHint="First, tap the glowing 'Love This Memory' button above ↑"
      readyHint="Memory loved! Now tap 'Next' below ↓"
    >
      <FloatingHeartsBurst triggerKey={heartBurst} count={10} />

      <div className="flex-1 min-h-0 flex items-center justify-center overflow-hidden">
        <motion.article
          key={memory.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className={`w-full max-w-3xl rounded-3xl bg-[#FFFDFB] border border-[#C58B7B]/40 p-3 sm:p-4 shadow-[0_22px_55px_-20px_rgba(94,19,43,0.24)] flex flex-col ${
            memory.isPortrait ? 'sm:flex-row sm:items-center sm:gap-5' : ''
          }`}
        >
          <div
            className={`relative rounded-2xl overflow-hidden bg-[#FCE7EF] shrink-0 ${
              memory.isPortrait
                ? 'w-[225px] sm:w-[270px] h-[30dvh] sm:h-[46dvh] max-h-[380px] mx-auto sm:mx-0'
                : 'w-full h-[30dvh] sm:h-[38dvh] max-h-[340px]'
            }`}
          >
            {memory.imageUrl ? (
              <img
                src={memory.imageUrl}
                alt={memory.title}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover ${
                  memory.imagePosition ?? 'object-[50%_28%]'
                }`}
              />
            ) : (
              <div
                className={`w-full h-full bg-gradient-to-br ${THEME_GRADIENTS[memory.themeColor]} flex flex-col items-center justify-center p-6 text-center`}
              >
                <SilkBowIcon
                  className="w-14 h-11 mb-3"
                  color={isDarkFallback ? '#F8CEDE' : '#C81E4A'}
                  accent={isDarkFallback ? '#C81E4A' : '#FFFBF7'}
                />
                <span
                  className={`font-display text-2xl sm:text-4xl font-semibold ${
                    isDarkFallback ? 'text-[#FFFBF7]' : 'text-[#5E132B]'
                  }`}
                >
                  {memory.title}
                </span>
              </div>
            )}
          </div>

          <div
            className={`flex flex-col gap-2.5 min-w-0 flex-1 ${
              memory.isPortrait ? 'px-2 sm:px-2 pt-3 sm:pt-0 pb-1' : 'px-2 sm:px-4 pt-3 pb-1.5'
            }`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#5E132B] leading-tight">
                {memory.title}
              </h3>
              {memory.date && (
                <span className="text-xs font-semibold text-[#C81E4A] tracking-wide shrink-0">
                  {memory.date}
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-[#6D2E42] leading-relaxed">
              {memory.story}
            </p>

            <div className="flex justify-end pt-0.5">
              <button
                type="button"
                disabled={cherished}
                onClick={handleCherish}
                className={`min-h-[42px] px-5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors ${
                  cherished
                    ? 'bg-[#FCE7EF] text-[#5E132B] border border-[#C81E4A]/40 cursor-default'
                    : 'tap-spotlight bg-[#C81E4A] hover:bg-[#A11539] text-white'
                }`}
              >
                {cherished ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#C81E4A]" />
                    <span>Loved</span>
                  </>
                ) : (
                  <>
                    <Heart className="w-3.5 h-3.5 fill-current" />
                    <span>Love This Memory</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.article>
      </div>
    </CardShell>
  );
}
