import { useState, useEffect, useRef, useCallback, PointerEvent } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Eye } from 'lucide-react';
import { CardShell } from './CardShell';
import { FloatingHeartsBurst, SilkBowIcon } from './Decorations';

interface ScratchSecret {
  id: string;
  heading: string;
  message: string;
}

interface ScratchCardSectionProps {
  secrets: ScratchSecret[];
  senderName: string;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function ScratchCardSection({
  secrets,
  senderName,
  isMusicPlaying,
  onToggleMusic,
  onPrev,
  onNext,
}: ScratchCardSectionProps) {
  const [secretIdx, setSecretIdx] = useState(0);
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});
  const [scratchPct, setScratchPct] = useState(0);
  const [heartBurst, setHeartBurst] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const moveTicksRef = useRef(0);

  const activeSecret = secrets[secretIdx] ?? secrets[0];
  const isCurrentRevealed = !!revealedMap[activeSecret.id];
  const allRevealed = secrets.every((s) => revealedMap[s.id]);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(190, Math.round(rect.height));
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'source-over';
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#E9C6BC');
    grad.addColorStop(0.28, '#D79E8D');
    grad.addColorStop(0.54, '#F5DDD5');
    grad.addColorStop(0.78, '#CE8E7D');
    grad.addColorStop(1, '#E6BFB5');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Metallic diagonal shimmer stripes
    ctx.strokeStyle = 'rgba(255, 251, 247, 0.28)';
    ctx.lineWidth = 10;
    for (let i = -h; i < w + h; i += 30) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.stroke();
    }

    // Inner dashed foil frame
    ctx.save();
    ctx.strokeStyle = 'rgba(94, 19, 43, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.restore();

    // Subtle sparkle stars on foil
    const sparkles = [
      [0.14, 0.24],
      [0.86, 0.22],
      [0.18, 0.78],
      [0.83, 0.76],
      [0.5, 0.2],
    ];
    ctx.fillStyle = 'rgba(255, 251, 247, 0.7)';
    sparkles.forEach(([sx, sy]) => {
      const x = w * sx;
      const y = h * sy;
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#5E132B';
    ctx.textAlign = 'center';
    ctx.font = '600 24px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Rub Gently to Scratch & Reveal', w / 2, h / 2 - 4);
    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(94, 19, 43, 0.8)';
    ctx.fillText(`A secret birthday promise from ${senderName}`, w / 2, h / 2 + 22);
  }, [senderName]);

  useEffect(() => {
    moveTicksRef.current = 0;
    lastPtRef.current = null;
    setScratchPct(0);
    if (!isCurrentRevealed) {
      const timer = window.setTimeout(() => paintFoil(), 50);
      return () => window.clearTimeout(timer);
    }
  }, [secretIdx, isCurrentRevealed, paintFoil]);

  const markRevealed = useCallback((id: string) => {
    setRevealedMap((prev) => {
      if (prev[id]) return prev;
      return { ...prev, [id]: true };
    });
    setScratchPct(100);
    setHeartBurst((b) => b + 1);
  }, []);

  const computeScratchedPct = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
    const { width, height } = canvas;
    if (!width || !height) return 0;
    const data = ctx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    let total = 0;
    // Sample every 12th pixel in stride for fast, smooth estimation
    for (let i = 3; i < data.length; i += 48) {
      total += 1;
      if (data[i] < 40) cleared += 1;
    }
    return total > 0 ? Math.min(100, Math.round((cleared / total) * 100)) : 0;
  };

  const eraseSegment = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || isCurrentRevealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 46;

    if (lastPtRef.current) {
      ctx.beginPath();
      ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 23, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    lastPtRef.current = { x, y };
    moveTicksRef.current += 1;

    if (moveTicksRef.current % 4 === 0) {
      const pct = computeScratchedPct(canvas, ctx);
      setScratchPct(pct);
      if (pct >= 52) {
        markRevealed(activeSecret.id);
      }
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (isCurrentRevealed) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    lastPtRef.current = null;
    eraseSegment(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || isCurrentRevealed) return;
    eraseSegment(e.clientX, e.clientY);
  };

  const handlePointerEnd = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  const displayPct = isCurrentRevealed ? 100 : Math.min(100, Math.round((scratchPct / 52) * 100));

  return (
    <CardShell
      title="Secret Scratch Card"
      onPrev={onPrev}
      onNext={onNext}
      isMusicPlaying={isMusicPlaying}
      onToggleMusic={onToggleMusic}
      nextDisabled={!allRevealed}
      nextHint={
        !isCurrentRevealed
          ? 'Rub across the rose-gold foil or tap "Reveal Now" above ↑'
          : 'Tap the glowing "Next Secret Card" button for the next promise ↑'
      }
      readyHint="All secrets revealed! Tap 'Next' below ↓"
    >
      <FloatingHeartsBurst triggerKey={heartBurst} count={16} />

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 overflow-hidden">
        <div className="text-center shrink-0">
          <p className="text-xs font-medium text-[#9C576B]">
            Card {secretIdx + 1} of {secrets.length} · Rub with your finger or mouse
          </p>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#5E132B] mt-0.5 text-balance">
            A Hidden Surprise Just for You
          </h3>
        </div>

        <div className="w-full max-w-xl rounded-3xl bg-[#FFFDFB] border border-[#C58B7B]/45 p-3 shadow-[0_22px_55px_-22px_rgba(94,19,43,0.24)]">
          <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#FFF5F7] via-[#FCE7EF] to-[#FFFBF7] border border-[#C58B7B]/25 min-h-[200px] sm:min-h-[235px] flex flex-col items-center justify-center p-5 sm:p-6 text-center">
            <SilkBowIcon className="w-10 h-8 mb-2" />
            <p className="text-xs font-semibold text-[#C81E4A]">{activeSecret.heading}</p>
            <p className="font-display italic text-lg sm:text-2xl font-medium text-[#5E132B] mt-2 leading-relaxed max-w-md">
              &ldquo;{activeSecret.message}&rdquo;
            </p>
            <p className="text-xs text-[#7A3B4E] mt-3 font-medium">
              Always yours, {senderName} ❤️
            </p>

            <motion.canvas
              ref={canvasRef}
              animate={{ opacity: isCurrentRevealed ? 0 : 1 }}
              transition={{ duration: 0.45 }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              className={`absolute inset-0 w-full h-full touch-none select-none cursor-grab active:cursor-grabbing ${
                isCurrentRevealed ? 'pointer-events-none' : ''
              }`}
              aria-label="Scratch off the rose-gold foil coating to reveal your surprise"
            />
          </div>

          {/* Smooth live scratch progress bar */}
          <div className="mt-2.5 px-1 flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full bg-[#FCE7EF] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#E87A98] to-[#C81E4A] transition-all duration-150"
                style={{ width: `${displayPct}%` }}
              />
            </div>
            <span className="text-[11px] font-semibold text-[#8E4B5E] tabular-nums shrink-0">
              {isCurrentRevealed ? 'Revealed!' : `${displayPct}% scratched`}
            </span>
          </div>
        </div>

        <div className="shrink-0 flex flex-wrap items-center justify-center gap-2.5">
          {!isCurrentRevealed && (
            <button
              type="button"
              onClick={() => markRevealed(activeSecret.id)}
              className="tap-spotlight min-h-[42px] px-4 rounded-xl bg-[#FCE7EF] hover:bg-[#F8CEDE] text-[#5E132B] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-[#C81E4A]" />
              <span>Reveal Now</span>
            </button>
          )}
          {isCurrentRevealed && !allRevealed && (
            <button
              type="button"
              onClick={() => setSecretIdx((i) => Math.min(i + 1, secrets.length - 1))}
              className="tap-spotlight min-h-[42px] px-4 rounded-xl bg-[#C81E4A] hover:bg-[#A11539] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Next Secret Card</span>
            </button>
          )}
        </div>
      </div>
    </CardShell>
  );
}
