import { MouseEvent, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, Heart, Music2, Sparkles } from 'lucide-react';
import { ASSETS } from '../data/customContent';
import { CardShell } from './CardShell';
import {
  FloatingHeartsBurst,
  ResilientArtImage,
  SilkBowIcon,
  StarSparkleIcon,
} from './Decorations';

interface VoiceMessageSectionProps {
  recipientDisplay: string;
  senderName: string;
  voiceNoteUrl?: string;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onPrev: () => void;
  onNext: () => void;
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const whole = Math.floor(sec);
  const mins = Math.floor(whole / 60);
  const rem = whole % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

const DEFAULT_VOICE_URL = '/assets/aistudio/Voice_261217_144618_16e99508.m4a';

const WAVE_BARS = [
  0.34, 0.58, 0.82, 0.52, 0.94, 0.68, 1.0, 0.76, 0.88, 0.48, 0.96, 0.7, 0.9,
  0.54, 0.98, 0.64, 0.86, 0.46, 0.78, 0.56, 0.42,
];

const FLOATING_NOTES = [
  { id: 0, left: '10%', delay: 0, duration: 3.4, size: 14, kind: 'heart' as const },
  { id: 1, left: '22%', delay: 0.7, duration: 3.9, size: 12, kind: 'sparkle' as const },
  { id: 2, left: '36%', delay: 1.4, duration: 3.2, size: 15, kind: 'heart' as const },
  { id: 3, left: '64%', delay: 0.4, duration: 3.6, size: 14, kind: 'heart' as const },
  { id: 4, left: '78%', delay: 1.1, duration: 3.8, size: 13, kind: 'sparkle' as const },
  { id: 5, left: '89%', delay: 1.8, duration: 3.5, size: 15, kind: 'heart' as const },
];

export function VoiceMessageSection({
  recipientDisplay,
  senderName,
  voiceNoteUrl,
  isMusicPlaying,
  onToggleMusic,
  onPrev,
  onNext,
}: VoiceMessageSectionProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [heartBurst, setHeartBurst] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioSrc = voiceNoteUrl?.trim() || DEFAULT_VOICE_URL;

  useEffect(() => {
    const audio = new Audio(audioSrc);
    audio.preload = 'metadata';

    audio.onloadedmetadata = () => {
      if (Number.isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
    };
    audio.ontimeupdate = () => {
      setCurrentTime(audio.currentTime);
    };
    audio.onended = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      setHeartBurst((b) => b + 1);
    };
    audio.onerror = () => {
      setIsPlaying(false);
      setErrorMsg('Unable to load the voice message right now. Please tap play again.');
    };

    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, [audioSrc]);

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    setErrorMsg(null);

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      if (isMusicPlaying) {
        onToggleMusic();
      }
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setHasPlayedOnce(true);
          setHeartBurst((b) => b + 1);
        })
        .catch(() => {
          setErrorMsg('Please tap Play again to start Ranit’s voice message.');
        });
    }
  };

  const handleSeek = (e: MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * duration;
    setCurrentTime(audio.currentTime);
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <CardShell
      title="A Voice Message from Ranit"
      onPrev={onPrev}
      onNext={onNext}
      darkTheme
      isMusicPlaying={isMusicPlaying}
      onToggleMusic={onToggleMusic}
      nextDisabled={!hasPlayedOnce}
      nextHint="Tap 'Play Voice Message' above to listen to Ranit's voice ↑"
      readyHint="Voice message heard! Tap 'Next' below for your final keepsake ↓"
    >
      <FloatingHeartsBurst triggerKey={heartBurst} count={16} />

      <div className="flex-1 min-h-0 flex items-center justify-center overflow-hidden">
        <motion.div
          animate={
            isPlaying
              ? {
                  boxShadow: [
                    '0 24px 70px -16px rgba(200,30,74,0.45)',
                    '0 28px 86px -12px rgba(248,206,222,0.42)',
                    '0 24px 70px -16px rgba(200,30,74,0.45)',
                  ],
                  borderColor: [
                    'rgba(248,206,222,0.48)',
                    'rgba(255,214,165,0.82)',
                    'rgba(248,206,222,0.48)',
                  ],
                }
              : {
                  boxShadow: '0 26px 70px -18px rgba(0,0,0,0.6)',
                  borderColor: 'rgba(230,196,186,0.45)',
                }
          }
          transition={
            isPlaying
              ? { repeat: Infinity, duration: 2.2, ease: 'easeInOut' }
              : { duration: 0.35 }
          }
          className="w-full max-w-xl rounded-3xl bg-gradient-to-b from-[#4A0E22]/92 to-[#360A19]/96 border-2 p-5 sm:p-7 text-center relative overflow-hidden"
        >
          {/* Ambient radial glow pulsing softly behind content while playing */}
          <AnimatePresence>
            {isPlaying && (
              <motion.div
                key="ambient-voice-glow"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: [0.22, 0.45, 0.22],
                  scale: [0.96, 1.06, 0.96],
                }}
                exit={{ opacity: 0 }}
                transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(200,30,74,0.42),rgba(248,206,222,0.1)_48%,transparent_75%)]"
                aria-hidden="true"
              />
            )}
          </AnimatePresence>

          {/* Continuous floating hearts & golden sparkles rising smoothly while playing */}
          <AnimatePresence>
            {isPlaying && (
              <div
                className="pointer-events-none absolute inset-0 overflow-hidden"
                aria-hidden="true"
              >
                {FLOATING_NOTES.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={{ y: 260, opacity: 0, scale: 0.6 }}
                    animate={{
                      y: [-10, -240],
                      x: [0, item.id % 2 === 0 ? 12 : -12, 0],
                      opacity: [0, 0.85, 0],
                      scale: [0.7, 1.15, 0.85],
                    }}
                    exit={{ opacity: 0 }}
                    transition={{
                      repeat: Infinity,
                      duration: item.duration,
                      delay: item.delay,
                      ease: 'easeOut',
                    }}
                    style={{ left: item.left, bottom: 0 }}
                    className="absolute text-[#F8CEDE]"
                  >
                    {item.kind === 'heart' ? (
                      <Heart
                        style={{ width: item.size, height: item.size }}
                        className="fill-[#F8CEDE]/80 text-[#F8CEDE]"
                      />
                    ) : (
                      <Sparkles
                        style={{ width: item.size, height: item.size }}
                        className="text-[#FFD6A5]"
                      />
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>

          <StarSparkleIcon className="w-4 h-4 absolute top-5 left-5 opacity-60" color="#F8CEDE" />
          <StarSparkleIcon className="w-4 h-4 absolute top-5 right-5 opacity-60" color="#FFD6A5" />

          <div className="relative z-10 flex flex-col items-center">
            {/* Portrait Halo with Expanding Concentric Ripple Rings while Playing */}
            <div className="relative mb-3.5 flex items-center justify-center">
              {isPlaying && (
                <>
                  <motion.span
                    animate={{ scale: [1, 1.55], opacity: [0.68, 0] }}
                    transition={{ repeat: Infinity, duration: 1.9, ease: 'easeOut' }}
                    className="pointer-events-none absolute w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-[#F8CEDE]"
                    aria-hidden="true"
                  />
                  <motion.span
                    animate={{ scale: [1, 1.85], opacity: [0.5, 0] }}
                    transition={{
                      repeat: Infinity,
                      duration: 1.9,
                      delay: 0.75,
                      ease: 'easeOut',
                    }}
                    className="pointer-events-none absolute w-24 h-24 sm:w-28 sm:h-28 rounded-full border border-[#FFD6A5]"
                    aria-hidden="true"
                  />
                </>
              )}

              <motion.div
                animate={
                  isPlaying
                    ? { scale: [1, 1.045, 1] }
                    : { scale: 1 }
                }
                transition={
                  isPlaying
                    ? { repeat: Infinity, duration: 1.4, ease: 'easeInOut' }
                    : { duration: 0.25 }
                }
                className="relative w-22 h-22 sm:w-26 sm:h-26 rounded-full p-1 bg-gradient-to-br from-[#F8CEDE] via-[#C58B7B] to-[#C81E4A] shadow-lg"
              >
                <div className="w-full h-full rounded-full overflow-hidden border-2 border-[#FFFBF7]">
                  <ResilientArtImage
                    src={ASSETS.anushkaIntro}
                    className="object-[50%_20%]"
                    alt="My lovely wife smiling"
                    fallbackTitle="For You"
                  />
                </div>
                <motion.span
                  animate={isPlaying ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                  transition={
                    isPlaying
                      ? { repeat: Infinity, duration: 0.9, ease: 'easeInOut' }
                      : { duration: 0.2 }
                  }
                  className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#C81E4A] text-white flex items-center justify-center border-2 border-[#360A19]"
                  aria-hidden="true"
                >
                  <Heart className="w-3.5 h-3.5 fill-current" />
                </motion.span>
              </motion.div>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F8CEDE]">
              <SilkBowIcon className="w-4 h-3.5" color="#F8CEDE" accent="#C81E4A" />
              <span>Just Before the End · For {recipientDisplay}</span>
            </div>

            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#FFFBF7] mt-1">
              Listen to {senderName}&apos;s Voice
            </h3>

            <AnimatePresence mode="wait">
              {isPlaying ? (
                <motion.div
                  key="now-playing-badge"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFD6A5]"
                >
                  <Music2 className="w-3.5 h-3.5 animate-bounce" />
                  <span>Playing straight from my heart...</span>
                </motion.div>
              ) : (
                <motion.p
                  key="idle-subtitle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="mt-1.5 text-xs text-[#F8CEDE]/80"
                >
                  A personal birthday wish recorded only for you ❤️
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="relative z-10 mt-4 flex flex-col items-center gap-3.5">
            {/* Synchronized Rose-Gold Equalizer Wave */}
            <div
              className="h-14 flex items-center justify-center gap-1 sm:gap-1.5 px-3"
              aria-hidden="true"
            >
              {WAVE_BARS.map((heightRatio, idx) => (
                <motion.span
                  key={idx}
                  animate={
                    isPlaying
                      ? {
                          scaleY: [
                            heightRatio * 0.3,
                            heightRatio * 1.15,
                            heightRatio * 0.45,
                            heightRatio * 0.95,
                          ],
                          opacity: [0.75, 1, 0.85, 1],
                        }
                      : { scaleY: heightRatio * 0.36, opacity: 0.55 }
                  }
                  transition={
                    isPlaying
                      ? {
                          repeat: Infinity,
                          duration: 0.62 + (idx % 5) * 0.11,
                          delay: (idx % 4) * 0.05,
                          ease: 'easeInOut',
                        }
                      : { duration: 0.3 }
                  }
                  className={`w-1.5 rounded-full origin-center transition-shadow ${
                    isPlaying
                      ? 'h-12 bg-gradient-to-t from-[#C81E4A] via-[#F8CEDE] to-[#FFD6A5] shadow-[0_0_10px_rgba(248,206,222,0.55)]'
                      : 'h-10 bg-gradient-to-t from-[#C81E4A]/70 via-[#F8CEDE]/70 to-[#FFD6A5]/70'
                  }`}
                />
              ))}
            </div>

            {/* Interactive Seek Progress Bar */}
            <div className="w-full max-w-sm">
              <div
                role="slider"
                tabIndex={0}
                aria-label="Voice message progress"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(currentTime)}
                onClick={handleSeek}
                className="h-2 rounded-full bg-white/15 overflow-hidden cursor-pointer relative group"
              >
                <div
                  className="h-full bg-gradient-to-r from-[#F8CEDE] via-[#FFD6A5] to-[#C81E4A] transition-all duration-150 relative"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#F8CEDE]/85 tabular-nums">
                <span>{formatSeconds(currentTime)}</span>
                <span>{duration > 0 ? formatSeconds(duration) : 'Voice Message'}</span>
              </div>
            </div>

            <motion.button
              type="button"
              onClick={handleTogglePlay}
              whileTap={{ scale: 0.97 }}
              className={`min-h-[48px] px-8 py-2.5 rounded-2xl bg-[#C81E4A] hover:bg-[#D92757] text-white text-sm font-semibold inline-flex items-center gap-2.5 shadow-lg transition-colors ${
                !hasPlayedOnce ? 'tap-spotlight-dark' : ''
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Pause Voice Message</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>{hasPlayedOnce ? 'Listen Again' : 'Play Voice Message'}</span>
                </>
              )}
            </motion.button>
          </div>

          {errorMsg && (
            <p className="relative z-10 mt-3 text-xs text-[#FFD6A5] font-medium">
              {errorMsg}
            </p>
          )}
        </motion.div>
      </div>
    </CardShell>
  );
}
