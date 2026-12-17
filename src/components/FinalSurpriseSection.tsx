import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gift, Heart, Check } from 'lucide-react';
import { ASSETS } from '../data/customContent';
import { CardShell } from './CardShell';
import {
  SilkBowIcon,
  FloatingHeartsBurst,
  ResilientArtImage,
  StarSparkleIcon,
} from './Decorations';

interface FinalSurpriseSectionProps {
  recipientDisplay: string;
  senderName: string;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function FinalSurpriseSection({
  recipientDisplay,
  senderName,
  isMusicPlaying,
  onToggleMusic,
  onPrev,
  onNext,
}: FinalSurpriseSectionProps) {
  const [unwrapped, setUnwrapped] = useState(false);
  const [heartsShowered, setHeartsShowered] = useState(false);
  const [heartBurst, setHeartBurst] = useState(0);

  const handleUnwrap = () => {
    setUnwrapped(true);
    setHeartBurst((b) => b + 1);
  };

  const handleShowerHearts = () => {
    setHeartsShowered(true);
    setHeartBurst((b) => b + 1);
  };

  const canProceed = unwrapped && heartsShowered;

  return (
    <CardShell
      title="A Birthday Gift Letter"
      onPrev={onPrev}
      onNext={onNext}
      darkTheme
      isMusicPlaying={isMusicPlaying}
      onToggleMusic={onToggleMusic}
      nextDisabled={!canProceed}
      nextHint={
        !unwrapped
          ? "Tap the glowing gift box or 'Open Gift' above ↑"
          : "Tap the glowing 'Shower Hearts' button above ↑"
      }
      readyHint="Gift letter opened! Tap 'Next' below to hear a voice message ↓"
    >
      <FloatingHeartsBurst triggerKey={heartBurst} count={18} />

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center overflow-hidden">
        <AnimatePresence mode="wait">
          {!unwrapped ? (
            <motion.div
              key="wrapped-box"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.06 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-md w-full flex flex-col items-center"
            >
              <motion.button
                type="button"
                onClick={handleUnwrap}
                whileHover={{ y: -5, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="tap-spotlight-dark w-40 h-40 sm:w-52 sm:h-52 rounded-3xl bg-gradient-to-br from-[#7A1838] via-[#5E132B] to-[#3B0D1D] border-2 border-[#E6C4BA]/50 shadow-[0_24px_60px_-15px_rgba(200,30,74,0.5)] flex flex-col items-center justify-center relative cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8CEDE]"
                aria-label="Unwrap birthday gift letter"
              >
                <div
                  className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-6 bg-gradient-to-r from-[#F8CEDE]/25 via-[#FCE7EF]/45 to-[#F8CEDE]/25 pointer-events-none"
                  aria-hidden="true"
                />
                <div
                  className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-6 bg-gradient-to-b from-[#F8CEDE]/25 via-[#FCE7EF]/45 to-[#F8CEDE]/25 pointer-events-none"
                  aria-hidden="true"
                />

                <SilkBowIcon
                  className="w-16 h-14 sm:w-20 sm:h-16 z-10 drop-shadow-md group-hover:scale-110 transition-transform"
                  color="#F8CEDE"
                  accent="#C81E4A"
                />
                <span className="mt-2.5 z-10 text-xs font-semibold tracking-wide text-[#FCE7EF]">
                  Tap to Open Gift
                </span>
              </motion.button>

              <h3 className="font-display text-2xl sm:text-4xl font-semibold text-[#FFFBF7] mt-5">
                A Birthday Gift Letter for {recipientDisplay}
              </h3>

              <button
                type="button"
                onClick={handleUnwrap}
                className="tap-spotlight-dark mt-4 min-h-[46px] px-6 py-2.5 rounded-2xl bg-[#C81E4A] hover:bg-[#D92757] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-lg transition-colors"
              >
                <Gift className="w-4 h-4" />
                <span>Open Gift</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="revealed-gift-letter"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-2xl rounded-3xl bg-gradient-to-b from-[#FFFDFB] to-[#FFF2F6] text-[#3B0D1D] border-2 border-[#E6C4BA] p-4 sm:p-7 shadow-[0_28px_70px_-16px_rgba(0,0,0,0.55)] relative overflow-hidden"
            >
              <div
                className="pointer-events-none absolute inset-2.5 sm:inset-3 rounded-2xl border border-[#C58B7B]/25"
                aria-hidden="true"
              />
              <StarSparkleIcon className="w-4 h-4 absolute top-5 left-5 opacity-60" color="#C58B7B" />
              <StarSparkleIcon className="w-4 h-4 absolute top-5 right-5 opacity-60" color="#C81E4A" />

              <div className="flex flex-col items-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 border-[#E6C4BA] shadow-md mb-2">
                  <ResilientArtImage
                    src={ASSETS.anushkaCornerTwo}
                    className="object-[50%_22%]"
                    alt="My lovely wife smiling with pink hearts"
                    fallbackTitle="My Beloved Wife"
                  />
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9C576B]">
                  My Birthday Gift Letter to You
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#5E132B] mt-0.5">
                  Dear {recipientDisplay},
                </h3>
              </div>

              <div className="mt-2.5 space-y-2 text-left sm:text-center max-w-xl mx-auto">
                <p className="font-display italic text-base sm:text-[1.22rem] font-medium leading-snug text-[#5E132B]">
                  &ldquo;From that unforgettable day on 4 March 2024 when our story began, to holding your hand in our secret wedding on 22 January 2025, and bringing you home with everyone&apos;s blessings—every moment with you has been my greatest gift.&rdquo;
                </p>
                <p className="text-xs sm:text-sm text-[#6D2E42] leading-relaxed">
                  You are my peace, my happiness, and my entire world. Happy Birthday, my beloved wife—may I keep celebrating every birthday of your life right beside you as your proudest husband.
                </p>
              </div>

              <p className="mt-3 font-display text-xl sm:text-2xl font-semibold text-[#C81E4A]">
                Forever &amp; Always Yours, {senderName} ❤️
              </p>

              <div className="mt-3.5 pt-3 border-t border-[#C58B7B]/25 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={heartsShowered}
                  onClick={handleShowerHearts}
                  className={`min-h-[42px] px-6 py-2 rounded-2xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                    heartsShowered
                      ? 'bg-[#FCE7EF] text-[#5E132B] border border-[#C81E4A]/40 cursor-default'
                      : 'tap-spotlight bg-[#C81E4A] hover:bg-[#A11539] text-white'
                  }`}
                >
                  {heartsShowered ? (
                    <>
                      <Check className="w-4 h-4 text-[#C81E4A]" />
                      <span>Hearts Sent with Love</span>
                    </>
                  ) : (
                    <>
                      <Heart className="w-4 h-4 fill-current" />
                      <span>Shower Hearts</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </CardShell>
  );
}
