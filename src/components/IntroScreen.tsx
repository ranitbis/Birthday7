import { motion } from 'motion/react';
import { ArrowRight, Hand } from 'lucide-react';
import { ASSETS, WORLD_CONTENT } from '../data/customContent';
import {
  SilkBowIcon,
  StarSparkleIcon,
  MiniRoseIcon,
  ResilientArtImage,
} from './Decorations';

interface IntroScreenProps {
  onStart: () => void;
}

export function IntroScreen({ onStart }: IntroScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      className="h-[100dvh] w-full flex flex-col overflow-hidden luxury-cream-canvas relative"
    >
      <div
        className="pointer-events-none fixed -top-24 -right-24 w-72 h-72 rounded-full bg-[#F8CEDE]/38 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#E6C4BA]/28 blur-3xl"
        aria-hidden="true"
      />

      <header className="shrink-0 h-14 px-4 sm:px-8 border-b border-[#C58B7B]/20 bg-[#FFFBF7]/85 flex items-center justify-between gap-4 z-10">
        <div className="flex items-center gap-2 min-w-0">
          <SilkBowIcon className="w-6 h-5 shrink-0" />
          <span className="font-display text-base sm:text-xl font-semibold tracking-tight text-[#5E132B] whitespace-nowrap truncate">
            {WORLD_CONTENT.brandTitle}
          </span>
        </div>

        <span className="text-xs font-medium text-[#7A3B4E] whitespace-nowrap shrink-0">
          For {WORLD_CONTENT.recipientDisplay} <span aria-hidden="true">·</span> By{' '}
          {WORLD_CONTENT.senderName}
        </span>
      </header>

      <main className="flex-1 min-h-0 flex items-center justify-center px-4 sm:px-8 py-3 z-10 overflow-hidden">
        <div className="w-full max-w-xl rounded-3xl bg-gradient-to-br from-[#FFFDFB] via-[#FFF6F9] to-[#FCE7EF]/85 border border-[#C58B7B]/40 p-6 sm:p-10 text-center shadow-[0_26px_65px_-22px_rgba(94,19,43,0.26)] relative overflow-hidden">
          <div
            className="pointer-events-none absolute inset-3 rounded-2xl border border-[#C58B7B]/20"
            aria-hidden="true"
          />
          <StarSparkleIcon
            className="w-4 h-4 absolute top-6 left-6 opacity-65"
            color="#C58B7B"
          />
          <MiniRoseIcon className="w-6 h-6 absolute bottom-6 right-6 opacity-60" />

          <div className="flex justify-center">
            <div className="relative w-36 h-36 sm:w-48 sm:h-48 rounded-full p-1.5 bg-gradient-to-br from-[#E6C4BA] via-[#F8CEDE] to-[#C81E4A]/50 shadow-xl animate-gentle-float">
              <div className="w-full h-full rounded-full overflow-hidden border-4 border-[#FFFBF7]">
                <ResilientArtImage
                  src={ASSETS.anushkaIntro}
                  alt="My lovely wife smiling with floating pink hearts"
                  className="object-[50%_20%]"
                  fallbackTitle="My Lovely Wife"
                />
              </div>
              <StarSparkleIcon
                className="w-5 h-5 absolute -top-1 right-2"
                color="#C81E4A"
              />
            </div>
          </div>

          <h1 className="mt-5 font-display text-[1.95rem] sm:text-5xl font-semibold leading-[1.06] text-[#5E132B] text-balance">
            {WORLD_CONTENT.heroHeading}
          </h1>

          <p className="mt-2.5 text-sm sm:text-base text-[#6D2E42] max-w-md mx-auto leading-relaxed">
            {WORLD_CONTENT.heroSubtitle}
          </p>
        </div>
      </main>

      {/* Bottom Middle Spotlighted Next Button */}
      <footer className="shrink-0 pb-4 sm:pb-6 pt-1 px-4 flex flex-col items-center gap-1.5 z-10">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#C81E4A]">
          <Hand className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Tap Next below to open your birthday surprise</span>
        </div>
        <motion.button
          type="button"
          onClick={onStart}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          className="tap-spotlight min-h-[48px] px-10 py-3 rounded-2xl bg-[#C81E4A] hover:bg-[#A11539] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E132B]"
        >
          <span>Next</span>
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      </footer>
    </motion.div>
  );
}
