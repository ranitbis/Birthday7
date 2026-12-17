import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  MailOpen,
  Play,
  Pause,
  Check,
} from 'lucide-react';
import { ASSETS } from '../data/customContent';
import { CardShell } from './CardShell';
import {
  ResilientArtImage,
  SilkBowIcon,
  FloatingHeartsBurst,
} from './Decorations';

interface LoveLetterSectionProps {
  letterBody: string;
  recipientDisplay: string;
  senderName: string;
  voiceNoteUrl?: string;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function LoveLetterSection({
  letterBody,
  recipientDisplay,
  senderName,
  voiceNoteUrl,
  isMusicPlaying,
  onToggleMusic,
  onPrev,
  onNext,
}: LoveLetterSectionProps) {
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [sentHeart, setSentHeart] = useState(false);
  const [typedCount, setTypedCount] = useState(0);
  const [heartBurst, setHeartBurst] = useState(0);
  const [isVoicePlaying, setIsVoicePlaying] = useState(false);

  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const cleanLetter = letterBody.trim();
  const isTypingDone = isEnvelopeOpen && typedCount >= cleanLetter.length;
  const canProceed = isEnvelopeOpen && isTypingDone;

  useEffect(() => {
    return () => {
      voiceAudioRef.current?.pause();
    };
  }, []);

  useEffect(() => {
    if (!isEnvelopeOpen) return;
    if (typedCount >= cleanLetter.length) return;

    const timer = window.setTimeout(() => {
      setTypedCount((prev) => {
        const next = Math.min(prev + 2, cleanLetter.length);
        if (next >= cleanLetter.length) {
          setHeartBurst((b) => b + 1);
        }
        return next;
      });
    }, 16);

    return () => window.clearTimeout(timer);
  }, [isEnvelopeOpen, typedCount, cleanLetter]);

  const handleOpenEnvelope = () => {
    setIsEnvelopeOpen(true);
    setTypedCount(0);
    setHeartBurst((b) => b + 1);
  };

  const handleSendHeart = () => {
    setSentHeart(true);
    setHeartBurst((b) => b + 1);
  };

  const handleToggleVoice = () => {
    if (!voiceNoteUrl) return;
    if (!voiceAudioRef.current) {
      const audio = new Audio(voiceNoteUrl);
      audio.onended = () => setIsVoicePlaying(false);
      voiceAudioRef.current = audio;
    }
    if (isVoicePlaying) {
      voiceAudioRef.current.pause();
      setIsVoicePlaying(false);
    } else {
      if (isMusicPlaying) {
        onToggleMusic();
      }
      voiceAudioRef.current
        .play()
        .then(() => setIsVoicePlaying(true))
        .catch(() => setIsVoicePlaying(false));
    }
  };

  return (
    <CardShell
      title="Love Letter"
      onPrev={onPrev}
      onNext={onNext}
      isMusicPlaying={isMusicPlaying}
      onToggleMusic={onToggleMusic}
      nextDisabled={!canProceed}
      nextHint={
        !isEnvelopeOpen
          ? 'Tap the glowing sealed envelope above to read your letter ↑'
          : 'Reading your letter... Next unlocks once every word is revealed'
      }
      readyHint="Letter revealed! Tap 'Next' below ↓"
    >
      <FloatingHeartsBurst triggerKey={heartBurst} count={14} />

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          {!isEnvelopeOpen ? (
            <motion.div
              key="sealed-envelope"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-xl flex flex-col items-center text-center"
            >
              <div className="w-36 sm:w-44 aspect-[3/4] rounded-3xl overflow-hidden border border-[#C58B7B]/40 shadow-[0_16px_38px_-16px_rgba(94,19,43,0.28)] mb-3 animate-gentle-float">
                <ResilientArtImage
                  src={ASSETS.anushkaLetter}
                  alt="My lovely wife smiling under floating hearts"
                  className="object-[50%_24%]"
                  fallbackTitle="Special Delivery"
                />
              </div>

              <p className="text-xs font-medium text-[#9C576B] tracking-wide mb-1">
                Special Delivery for {recipientDisplay}
              </p>
              <h3 className="font-display text-2xl sm:text-4xl font-semibold text-[#5E132B] text-balance">
                A Sealed Letter Waiting Just for You
              </h3>

              <motion.button
                type="button"
                onClick={handleOpenEnvelope}
                whileHover={{ y: -4, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                className="tap-spotlight mt-4 w-full max-w-sm rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#FCEEF3] to-[#F8D9E4] border border-[#C58B7B]/45 p-5 sm:p-6 relative group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E4A]"
              >
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-[#C81E4A] text-[#FFFBF7] flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                    <Heart className="w-6 h-6 fill-current" />
                  </div>
                  <div className="font-display text-xl font-semibold text-[#5E132B]">
                    To: {recipientDisplay}
                  </div>
                  <span className="text-xs font-semibold text-[#C81E4A] inline-flex items-center gap-1.5">
                    <MailOpen className="w-3.5 h-3.5" />
                    <span>Tap Here to Open &amp; Read</span>
                  </span>
                </div>
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="open-letter"
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-2xl flex flex-col"
            >
              <div className="rounded-3xl bg-[#FFFDF9] border border-[#C58B7B]/45 p-4 sm:p-7 shadow-[0_22px_55px_-20px_rgba(94,19,43,0.25)] flex flex-col relative overflow-hidden">
                <div
                  className="pointer-events-none absolute inset-2.5 rounded-2xl border border-[#C58B7B]/15"
                  aria-hidden="true"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C58B7B]/20 pb-2.5 mb-3 relative">
                  <div className="flex items-center gap-2">
                    <SilkBowIcon className="w-5 h-4" />
                    <span className="text-xs font-medium text-[#8E4B5E]">
                      From {senderName}&apos;s Heart
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {voiceNoteUrl && (
                      <button
                        type="button"
                        onClick={handleToggleVoice}
                        className="min-h-[36px] px-3 rounded-xl bg-[#C81E4A] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        {isVoicePlaying ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5" />
                        )}
                        <span>Voice Greeting</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleSendHeart}
                      className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                        sentHeart
                          ? 'bg-[#FCE7EF] text-[#5E132B] border border-[#C81E4A]/40'
                          : 'bg-[#C81E4A] hover:bg-[#A11539] text-white'
                      }`}
                    >
                      {sentHeart ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#C81E4A]" />
                          <span>Heart Sent</span>
                        </>
                      ) : (
                        <>
                          <Heart className="w-3.5 h-3.5 fill-current" />
                          <span>Send Heart</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="font-display italic text-[0.94rem] sm:text-[1.18rem] leading-[1.5] sm:leading-[1.62] text-[#4A0E22] whitespace-pre-wrap relative">
                  {cleanLetter.slice(0, typedCount)}
                  {!isTypingDone && (
                    <span
                      className="inline-block w-0.5 h-4 sm:h-5 bg-[#C81E4A] ml-0.5 align-middle"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </CardShell>
  );
}
