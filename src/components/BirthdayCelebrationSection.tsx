import { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Volume2,
  VolumeX,
  ArrowLeft,
  ArrowRight,
  Wind,
  Utensils,
  Sparkles,
  Lock,
  Hand,
} from 'lucide-react';
import { Cake3DScene } from './Cake3DScene';
import { SilkBowIcon } from './Decorations';

interface BirthdayCelebrationSectionProps {
  recipientName: string;
  senderName: string;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onPrev: () => void;
  onNext: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  gravity: number;
  shape: 'circle' | 'rect';
  rotation: number;
  vRot: number;
}

const CELEBRATION_COLORS = [
  '#C81E4A',
  '#F8CEDE',
  '#C58B7B',
  '#FFD166',
  '#FFFBF7',
];

export function BirthdayCelebrationSection({
  recipientName,
  senderName,
  isMusicPlaying,
  onToggleMusic,
  onPrev,
  onNext,
}: BirthdayCelebrationSectionProps) {
  // 8 top candles + 6 middle-tier candles + "1" + "7" = 16 candles, ALL lit initially!
  const [litCandles, setLitCandles] = useState<boolean[]>(() => Array(16).fill(true));
  const [isBlowingWave, setIsBlowingWave] = useState(false);
  const [hasBlownOutAll, setHasBlownOutAll] = useState(false);
  const [knifePickedUp, setKnifePickedUp] = useState(false);
  const [cutActive, setCutActive] = useState(false);
  const [cutComplete, setCutComplete] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  const anyLit = litCandles.some(Boolean);
  const candlesAllOut = hasBlownOutAll && !anyLit;
  const bothActionsDone = candlesAllOut && cutComplete;

  const cakeSpotlight: 'blow' | 'pickup' | 'cut' | null =
    !candlesAllOut
      ? 'blow'
      : !knifePickedUp
      ? 'pickup'
      : !cutComplete && !cutActive
      ? 'cut'
      : null;

  const cakeGuideText = bothActionsDone
    ? `Happy Birthday to My Wife! ❤️ (${senderName}) — Tap 'Next' below ↓`
    : cakeSpotlight === 'blow'
    ? "Step 1: Tap 'Blow Out Candles' below (or tap the flames) ↓"
    : cakeSpotlight === 'pickup'
    ? "Step 2: Tap 'Pick Up Knife' below (or tap the knife) ↓"
    : cakeSpotlight === 'cut'
    ? "Step 3: Tap 'Cut the Cake' below (or swipe cake front) ↓"
    : cutActive && !cutComplete
    ? 'Slicing your 16th birthday cake...'
    : 'Blow out all candles to unlock your birthday wish!';

  const spawnCelebrationBurst = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.width;
    const height = canvas.height;

    const centers = [
      { x: width * 0.22, y: height * 0.25 },
      { x: width * 0.5, y: height * 0.18 },
      { x: width * 0.78, y: height * 0.25 },
    ];

    centers.forEach((c) => {
      for (let i = 0; i < 38; i++) {
        const angle = (Math.PI * 2 * i) / 38 + Math.random() * 0.2;
        const speed = 2.2 + Math.random() * 4.8;
        particlesRef.current.push({
          x: c.x,
          y: c.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 3 + Math.random() * 3.5,
          color:
            CELEBRATION_COLORS[
              Math.floor(Math.random() * CELEBRATION_COLORS.length)
            ],
          alpha: 1,
          decay: 0.01 + Math.random() * 0.008,
          gravity: 0.052,
          shape: 'circle',
          rotation: 0,
          vRot: 0,
        });
      }
    });

    for (let i = 0; i < 75; i++) {
      particlesRef.current.push({
        x: Math.random() * width,
        y: -10 - Math.random() * 90,
        vx: (Math.random() - 0.5) * 2.4,
        vy: 2.2 + Math.random() * 3.4,
        size: 6 + Math.random() * 5,
        color:
          CELEBRATION_COLORS[
            Math.floor(Math.random() * CELEBRATION_COLORS.length)
          ],
        alpha: 1,
        decay: 0.005 + Math.random() * 0.004,
        gravity: 0.028,
        shape: 'rect',
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.16,
      });
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const tick = () => {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const list = particlesRef.current;
        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += p.gravity;
          p.alpha -= p.decay;
          p.rotation += p.vRot;

          if (p.alpha <= 0 || p.y > canvas.height + 30) {
            list.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle = p.color;
          ctx.translate(p.x, p.y);
          if (p.shape === 'rect') {
            ctx.rotate(p.rotation);
            ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleToggleCandle = (idx: number) => {
    if (isBlowingWave || hasBlownOutAll) return;
    setLitCandles((prev) => {
      if (!prev[idx]) return prev;
      const next = [...prev];
      next[idx] = false;
      if (!next.some(Boolean)) {
        setHasBlownOutAll(true);
        spawnCelebrationBurst();
      }
      return next;
    });
  };

  const handleBlowAllCandles = () => {
    if (isBlowingWave || !anyLit) return;
    setIsBlowingWave(true);
    // Gentle breeze wave blowing out all 16 candles gracefully
    litCandles.forEach((_, idx) => {
      window.setTimeout(() => {
        setLitCandles((prev) => {
          const next = [...prev];
          next[idx] = false;
          return next;
        });
      }, idx * 65);
    });
    window.setTimeout(() => {
      setIsBlowingWave(false);
      setHasBlownOutAll(true);
      spawnCelebrationBurst();
    }, litCandles.length * 68);
  };

  const handlePickUpKnife = () => {
    if (!candlesAllOut || isBlowingWave) return;
    setKnifePickedUp(true);
  };

  const handleSliceCake = () => {
    if (!candlesAllOut || isBlowingWave) return;
    if (!knifePickedUp) setKnifePickedUp(true);
    setCutActive(true);
  };

  const handleCutComplete = useCallback(() => {
    setCutComplete(true);
    spawnCelebrationBurst();
    window.setTimeout(() => spawnCelebrationBurst(), 950);
  }, [spawnCelebrationBurst]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="h-[100dvh] w-full bg-[#270813] text-[#FFFBF7] overflow-hidden flex flex-col relative"
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-50"
        aria-hidden="true"
      />

      {/* Full-viewport 3D Cake Stage */}
      <div className="absolute inset-0">
        <Cake3DScene
          recipientName={recipientName}
          litCandles={litCandles}
          knifePickedUp={knifePickedUp}
          cutActive={cutActive}
          onToggleCandle={handleToggleCandle}
          onPickUpKnife={handlePickUpKnife}
          onSliceCake={handleSliceCake}
          onCutComplete={handleCutComplete}
        />
      </div>

      {/* Clean Top Header: ONLY Previous, Title, Sound Toggle (NO Next at top, NO backdrop-blur) */}
      <header className="relative z-10 h-13 sm:h-14 px-3 sm:px-8 flex items-center justify-between gap-2 bg-[#270813]/92 border-b border-[#C58B7B]/25">
        <button
          type="button"
          onClick={onPrev}
          className="min-h-[40px] px-3 -ml-1 inline-flex items-center gap-1.5 rounded-xl text-xs sm:text-sm font-medium text-[#FCE7EF] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        <div className="flex items-center gap-2 min-w-0 text-center">
          <SilkBowIcon
            className="w-5 h-4 shrink-0 hidden sm:block"
            color="#F8CEDE"
            accent="#C81E4A"
          />
          <h2 className="font-display text-lg sm:text-2xl font-semibold truncate">
            16th Birthday Cake
          </h2>
        </div>

        <div className="flex items-center justify-end min-w-[78px] shrink-0">
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={isMusicPlaying ? 'Mute birthday melody' : 'Play birthday melody'}
            className="min-h-[40px] w-10 rounded-xl inline-flex items-center justify-center text-[#F8CEDE] hover:bg-white/10 transition-colors"
          >
            {isMusicPlaying ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4 opacity-65" />
            )}
          </button>
        </div>
      </header>

      {/* Unobstructed stage before cutting; show celebratory banner after cake is cut */}
      <div className="relative z-10 flex-1 min-h-0 pointer-events-none flex flex-col items-center pt-3 sm:pt-4 px-4">
        <AnimatePresence>
          {bothActionsDone && (
            <motion.div
              key="cake-celebration-banner"
              initial={{ opacity: 0, y: -14, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-md w-full rounded-3xl bg-[#3B0D1D]/90 border border-[#E6C4BA]/55 px-5 py-3.5 text-center shadow-[0_18px_46px_-12px_rgba(0,0,0,0.65)]"
            >
              <div className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFD6A5] mb-0.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>With All My Love</span>
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#FFFBF7] leading-tight">
                Happy Birthday to My Wife! ❤️
              </h3>
              <p className="text-xs sm:text-sm text-[#F8CEDE] mt-1">
                Celebrating your 16th birthday &amp; our forever — {senderName}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Dock: Cake Interactive Controls + Live Hand Guide + Spotlighted Next Button */}
      <div className="mt-auto relative z-10 pb-3 pt-2 px-3 flex flex-col items-center gap-1.5 bg-[#270813]/90 border-t border-[#C58B7B]/20">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {!candlesAllOut ? (
            <button
              type="button"
              disabled={isBlowingWave}
              onClick={handleBlowAllCandles}
              className={`min-h-[40px] px-4 rounded-xl bg-[#C81E4A] hover:bg-[#A11539] disabled:opacity-75 text-xs font-semibold text-white inline-flex items-center gap-1.5 shadow-sm transition-colors ${
                cakeSpotlight === 'blow' && !isBlowingWave ? 'tap-spotlight-dark' : ''
              }`}
            >
              <Wind className="w-3.5 h-3.5 text-[#FFD6A5]" />
              <span>{isBlowingWave ? 'Blowing Out Candles...' : 'Blow Out Candles'}</span>
            </button>
          ) : !knifePickedUp ? (
            <button
              type="button"
              onClick={handlePickUpKnife}
              className={`min-h-[40px] px-4 rounded-xl bg-[#C81E4A] hover:bg-[#A11539] text-xs font-semibold text-white inline-flex items-center gap-1.5 shadow-sm transition-colors ${
                cakeSpotlight === 'pickup' ? 'tap-spotlight-dark' : ''
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>Pick Up Knife</span>
            </button>
          ) : !cutActive ? (
            <button
              type="button"
              onClick={handleSliceCake}
              className={`min-h-[40px] px-4 rounded-xl bg-[#C81E4A] hover:bg-[#A11539] text-xs font-semibold text-white inline-flex items-center gap-1.5 shadow-sm transition-colors ${
                cakeSpotlight === 'cut' ? 'tap-spotlight-dark' : ''
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Cut the Cake</span>
            </button>
          ) : null}
        </div>

        <div
          className={`flex items-center justify-center gap-1.5 text-xs font-semibold text-center leading-tight ${
            bothActionsDone ? 'text-[#F8CEDE]' : 'text-[#FFD6A5]'
          }`}
        >
          <Hand className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{cakeGuideText}</span>
        </div>

        {/* Bottom Middle Next Button */}
        <button
          type="button"
          disabled={!bothActionsDone}
          onClick={onNext}
          className={`min-h-[44px] px-8 sm:px-10 rounded-2xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
            bothActionsDone
              ? 'tap-spotlight-dark bg-[#C81E4A] hover:bg-[#A11539] text-white'
              : 'bg-white/10 text-[#F8CEDE]/45 border border-white/15 cursor-not-allowed'
          }`}
        >
          {bothActionsDone ? (
            <>
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5" />
              <span>Next</span>
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}
