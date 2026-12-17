import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart } from 'lucide-react';
import { CardShell } from './CardShell';
import { FloatingHeartsBurst, MiniRoseIcon } from './Decorations';

interface VirtualHugSectionProps {
  recipientDisplay: string;
  senderName: string;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function VirtualHugSection({
  recipientDisplay,
  senderName,
  isMusicPlaying,
  onToggleMusic,
  onPrev,
  onNext,
}: VirtualHugSectionProps) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hugDelivered, setHugDelivered] = useState(false);
  const [heartBurst, setHeartBurst] = useState(0);

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!holding || hugDelivered) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      return;
    }

    lastTimeRef.current = performance.now();

    const step = (now: number) => {
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      setProgress((prev) => {
        const next = Math.min(100, prev + dt * 62);
        if (next >= 100) {
          setHugDelivered(true);
          setHolding(false);
          setHeartBurst((b) => b + 1);
          if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
            try {
              navigator.vibrate([45, 70, 90]);
            } catch {
              // Ignore unsupported vibrate
            }
          }
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [holding, hugDelivered]);

  const handleInstantHug = () => {
    setProgress(100);
    setHugDelivered(true);
    setHeartBurst((b) => b + 1);
  };

  const ringRadius = 68;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <CardShell
      title="Warm Hug"
      onPrev={onPrev}
      onNext={onNext}
      isMusicPlaying={isMusicPlaying}
      onToggleMusic={onToggleMusic}
      nextDisabled={!hugDelivered}
      nextHint="Press & hold (or tap) the glowing heart button in the middle ↑"
      readyHint="Warm hug delivered! Tap 'Next' below ↓"
    >
      <FloatingHeartsBurst triggerKey={heartBurst} count={18} />

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center overflow-hidden">
        <div className="w-full max-w-lg rounded-3xl bg-[#FFFDFB] border border-[#C58B7B]/40 p-5 sm:p-9 shadow-[0_22px_55px_-22px_rgba(94,19,43,0.24)] relative overflow-hidden">
          <div
            className="pointer-events-none absolute inset-3 rounded-2xl border border-[#C58B7B]/16"
            aria-hidden="true"
          />

          <p className="text-xs font-medium text-[#9C576B]">
            From {senderName} to {recipientDisplay}
          </p>

          <h3 className="font-display text-2xl sm:text-4xl font-semibold text-[#5E132B] mt-1 text-balance">
            {hugDelivered
              ? 'Warmest Birthday Hug Delivered!'
              : 'Press & Hold for a Heartbeat Hug'}
          </h3>

          <div className="mt-5 mb-4 flex justify-center">
            <div className="relative w-40 h-40 sm:w-44 sm:h-44 flex items-center justify-center">
              <svg
                className="w-full h-full -rotate-90 pointer-events-none"
                viewBox="0 0 160 160"
                aria-hidden="true"
              >
                <circle
                  cx="80"
                  cy="80"
                  r={ringRadius}
                  fill="none"
                  stroke="#FCE7EF"
                  strokeWidth="8"
                />
                <circle
                  cx="80"
                  cy="80"
                  r={ringRadius}
                  fill="none"
                  stroke="#C81E4A"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>

              <motion.button
                type="button"
                onPointerDown={() => !hugDelivered && setHolding(true)}
                onPointerUp={() => setHolding(false)}
                onPointerLeave={() => setHolding(false)}
                onPointerCancel={() => setHolding(false)}
                onClick={() => {
                  if (!hugDelivered && progress < 15) handleInstantHug();
                }}
                animate={{
                  scale: holding ? [1, 1.09, 0.98, 1.09, 1] : hugDelivered ? 1.05 : 1,
                }}
                transition={{
                  duration: holding ? 0.75 : 0.3,
                  repeat: holding ? Infinity : 0,
                }}
                disabled={hugDelivered}
                aria-label="Press and hold for a warm birthday hug"
                className={`absolute w-28 h-28 rounded-full flex flex-col items-center justify-center shadow-lg transition-colors select-none touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E132B] ${
                  hugDelivered
                    ? 'bg-[#C81E4A] text-white cursor-default'
                    : holding
                    ? 'bg-[#A11539] text-white'
                    : 'tap-spotlight bg-gradient-to-br from-[#FCE7EF] to-[#F8CEDE] text-[#C81E4A]'
                }`}
              >
                <Heart className="w-10 h-10 fill-current" />
                <span className="text-[11px] font-semibold mt-1">
                  {hugDelivered ? 'Held Tight!' : holding ? 'Feeling Love...' : 'Hold or Tap'}
                </span>
              </motion.button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {hugDelivered ? (
              <motion.div
                key="delivered"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                <div className="flex items-center justify-center gap-2">
                  <MiniRoseIcon className="w-5 h-5" />
                  <p className="font-display italic text-lg sm:text-xl text-[#5E132B]">
                    &ldquo;Closing my eyes and holding my lovely wife extra tight right now.&rdquo;
                  </p>
                  <MiniRoseIcon className="w-5 h-5" />
                </div>
              </motion.div>
            ) : (
              <motion.p
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xs sm:text-sm text-[#7A3B4E]"
              >
                Hold the heart button for a moment—or tap it—to feel my heartbeat hug.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </CardShell>
  );
}
