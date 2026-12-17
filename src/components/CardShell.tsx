import { ReactNode } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, LogOut, Volume2, VolumeX, Lock, Hand } from 'lucide-react';
import { SilkBowIcon } from './Decorations';

interface CardShellProps {
  title: string;
  onPrev: () => void;
  onNext: () => void;
  isLastStep?: boolean;
  darkTheme?: boolean;
  isMusicPlaying?: boolean;
  onToggleMusic?: () => void;
  nextDisabled?: boolean;
  nextHint?: string;
  readyHint?: string;
  children: ReactNode;
}

export function CardShell({
  title,
  onPrev,
  onNext,
  isLastStep = false,
  darkTheme = false,
  isMusicPlaying = false,
  onToggleMusic,
  nextDisabled = false,
  nextHint,
  readyHint,
  children,
}: CardShellProps) {
  const activeGuideText = nextDisabled
    ? nextHint
    : readyHint ?? (isLastStep ? 'Everything complete! Tap Exit below' : 'All done! Tap Next below to continue');

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className={`h-[100dvh] w-full flex flex-col overflow-hidden relative ${
        darkTheme
          ? 'luxury-burgundy-canvas text-[#FFFBF7]'
          : 'luxury-cream-canvas text-[#3B0D1D]'
      }`}
    >
      {/* Subtle Rose-Gold Ambient Corner Glows */}
      <div
        className={`pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl ${
          darkTheme ? 'bg-[#C81E4A]/18' : 'bg-[#F8CEDE]/30'
        }`}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full blur-3xl ${
          darkTheme ? 'bg-[#E6C4BA]/10' : 'bg-[#E6C4BA]/22'
        }`}
        aria-hidden="true"
      />

      {/* Top Header: Previous (Left), Title (Center), Sound Toggle (Right) */}
      <header
        className={`shrink-0 h-13 sm:h-14 px-3 sm:px-8 flex items-center justify-between gap-2 border-b z-20 ${
          darkTheme
            ? 'border-[#C58B7B]/25 bg-[#2A0814]/90'
            : 'border-[#C58B7B]/22 bg-[#FFFBF7]/90'
        }`}
      >
        <button
          type="button"
          onClick={onPrev}
          className={`min-h-[40px] px-3 -ml-1 inline-flex items-center gap-1.5 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E4A] ${
            darkTheme
              ? 'text-[#FCE7EF] hover:bg-white/10'
              : 'text-[#5E132B] hover:bg-[#FCE7EF]/75'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        <div className="flex items-center gap-2 min-w-0 text-center">
          <SilkBowIcon
            className="w-5 h-4 shrink-0 hidden sm:block"
            color={darkTheme ? '#F8CEDE' : '#C81E4A'}
            accent={darkTheme ? '#C81E4A' : '#FCE7EF'}
          />
          <h2 className="font-display text-lg sm:text-2xl font-semibold tracking-tight truncate leading-tight">
            {title}
          </h2>
        </div>

        <div className="flex items-center justify-end min-w-[78px] shrink-0">
          {onToggleMusic && (
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={isMusicPlaying ? 'Mute birthday melody' : 'Play birthday melody'}
              title={isMusicPlaying ? 'Mute melody' : 'Play melody'}
              className={`min-h-[40px] w-10 rounded-xl inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E4A] ${
                darkTheme
                  ? 'text-[#F8CEDE] hover:bg-white/10'
                  : 'text-[#5E132B] hover:bg-[#FCE7EF]/75'
              }`}
            >
              {isMusicPlaying ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4 opacity-65" />
              )}
            </button>
          )}
        </div>
      </header>

      {/* Zero-Scroll Viewport Stage */}
      <main className="flex-1 min-h-0 overflow-hidden flex flex-col relative z-10">
        <div className="max-w-5xl w-full mx-auto px-3.5 sm:px-8 py-2 sm:py-3.5 flex-1 min-h-0 flex flex-col">
          {children}
        </div>
      </main>

      {/* Bottom Middle Guided Footer: Live What-To-Do-Next Prompt + Spotlighted Next Button */}
      <footer
        className={`shrink-0 pb-3 sm:pb-4 pt-1.5 px-4 flex flex-col items-center justify-center gap-1.5 z-20 border-t ${
          darkTheme
            ? 'bg-[#260712]/88 border-[#C58B7B]/18'
            : 'bg-[#FFFBF7]/90 border-[#C58B7B]/18'
        }`}
      >
        {activeGuideText && (
          <div
            className={`flex items-center justify-center gap-1.5 text-xs font-semibold text-center leading-tight ${
              nextDisabled
                ? darkTheme
                  ? 'text-[#FFD6A5]'
                  : 'text-[#C81E4A]'
                : darkTheme
                ? 'text-[#F8CEDE]'
                : 'text-[#5E132B]'
            }`}
          >
            <Hand className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{activeGuideText}</span>
          </div>
        )}

        <button
          type="button"
          disabled={nextDisabled}
          onClick={onNext}
          className={`min-h-[44px] px-8 sm:px-10 rounded-2xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E4A] ${
            nextDisabled
              ? darkTheme
                ? 'bg-white/10 text-[#F8CEDE]/45 border border-white/15 cursor-not-allowed'
                : 'bg-[#FCE7EF]/65 text-[#9C576B]/65 border border-[#C58B7B]/25 cursor-not-allowed'
              : `${
                  darkTheme ? 'tap-spotlight-dark' : 'tap-spotlight'
                } bg-[#C81E4A] hover:bg-[#A11539] text-white`
          }`}
        >
          {nextDisabled ? (
            <>
              <Lock className="w-3.5 h-3.5" />
              <span>{isLastStep ? 'Exit' : 'Next'}</span>
            </>
          ) : isLastStep ? (
            <>
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit</span>
            </>
          ) : (
            <>
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </footer>
    </motion.div>
  );
}
