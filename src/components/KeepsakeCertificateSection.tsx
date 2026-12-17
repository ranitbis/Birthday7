import { useState } from 'react';
import { Award, Download, Check, CalendarHeart } from 'lucide-react';
import { CardShell } from './CardShell';
import { SilkBowIcon, StarSparkleIcon } from './Decorations';

interface CertificateData {
  awardedTo: string;
  title: string;
  subtitle: string;
  signedBy: string;
  dateLabel: string;
}

interface KeepsakeCertificateSectionProps {
  certificate: CertificateData;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onPrev: () => void;
  onExit: () => void;
}

const BIRTHDAY_DATE_TEXT = '18 December 2026';
const CARD_LETTER_LINES = [
  'My Dearest Wife,',
  'On this special birthday of yours—18 December—this card is my',
  'forever token of love for you. From the first day we met,',
  'to marrying you secretly on 22 January 2025, and bringing you',
  'home with everyone’s blessings—you are my whole universe.',
  'I promise to stand beside you and love you endlessly forever.',
];

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let n = 0; n < words.length; n++) {
    const testLine = line ? `${line} ${words[n]}` : words[n];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[n];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export function KeepsakeCertificateSection({
  certificate,
  isMusicPlaying,
  onToggleMusic,
  onPrev,
  onExit,
}: KeepsakeCertificateSectionProps) {
  const [hasSavedOnce, setHasSavedOnce] = useState(false);

  const handleSaveCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 840;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const bgGrad = ctx.createLinearGradient(0, 0, 1200, 840);
      bgGrad.addColorStop(0, '#FFFDF9');
      bgGrad.addColorStop(0.5, '#FFF4F7');
      bgGrad.addColorStop(1, '#FCE7EF');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1200, 840);

      // Rose-gold double ornamental frame
      ctx.strokeStyle = '#C58B7B';
      ctx.lineWidth = 6;
      ctx.strokeRect(40, 40, 1120, 760);

      ctx.strokeStyle = '#E6C4BA';
      ctx.lineWidth = 2;
      ctx.strokeRect(60, 60, 1080, 720);

      ctx.textAlign = 'center';

      // Birthday Date Crest
      ctx.fillStyle = '#9C576B';
      ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`TOKEN OF LOVE  ·  ${BIRTHDAY_DATE_TEXT.toUpperCase()}`, 600, 130);

      ctx.fillStyle = '#5E132B';
      ctx.font = '600 54px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('Happy Birthday, My Beloved Wife', 600, 198);

      // Decorative divider
      ctx.strokeStyle = '#D9A79B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(410, 228);
      ctx.lineTo(790, 228);
      ctx.stroke();

      // Letter greeting & heartfelt body
      ctx.fillStyle = '#C81E4A';
      ctx.font = 'italic 600 34px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('My Dearest Wife,', 600, 286);

      ctx.fillStyle = '#5E132B';
      ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
      let nextY = wrapCanvasText(
        ctx,
        'On this blessed birthday of yours—18 December—this card is my forever token of love for you. From our very first meeting, to our secret wedding on 22 January 2025, and bringing you home with everyone’s blessings, every heartbeat of mine belongs only to you.',
        600,
        345,
        920,
        46
      );

      nextY += 14;
      ctx.fillStyle = '#7A3B4E';
      ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
      wrapCanvasText(
        ctx,
        'No matter how many birthdays come and go, I promise to hold your hand, protect your smile, and love you endlessly for my entire life.',
        600,
        nextY,
        880,
        38
      );

      // Signature block
      ctx.strokeStyle = '#C58B7B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(400, 695);
      ctx.lineTo(800, 695);
      ctx.stroke();

      ctx.fillStyle = '#C81E4A';
      ctx.font = 'italic 700 40px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(`Forever & Always Yours, ${certificate.signedBy} ❤️`, 600, 675);

      ctx.fillStyle = '#9C576B';
      ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${BIRTHDAY_DATE_TEXT} · Saved as a Token of My Love`, 600, 735);

      const link = document.createElement('a');
      link.download = 'birthday-love-card-for-my-wife.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    }

    setHasSavedOnce(true);
  };

  return (
    <CardShell
      title="Your Birthday Keepsake Card"
      onPrev={onPrev}
      onNext={onExit}
      isLastStep
      isMusicPlaying={isMusicPlaying}
      onToggleMusic={onToggleMusic}
      nextDisabled={!hasSavedOnce}
      nextHint="Tap 'Save Keepsake Card' below to save this birthday love letter ↑"
      readyHint="Love card saved! Tap 'Exit' below to finish ↓"
    >
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-2.5 overflow-hidden">
        <div className="w-full max-w-2xl rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#FFF6F9] to-[#FCE7EF] border-2 border-[#C58B7B]/55 p-4 sm:p-7 text-center shadow-[0_24px_60px_-20px_rgba(94,19,43,0.24)] relative overflow-hidden">
          <div
            className="pointer-events-none absolute inset-2.5 sm:inset-3 rounded-2xl border border-[#C58B7B]/30"
            aria-hidden="true"
          />
          <StarSparkleIcon className="w-4 h-4 absolute top-5 left-5 opacity-65" color="#C58B7B" />
          <StarSparkleIcon className="w-4 h-4 absolute top-5 right-5 opacity-65" color="#C81E4A" />

          <div className="relative z-10 flex flex-col items-center">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#9C576B] tracking-wide">
              <CalendarHeart className="w-3.5 h-3.5 text-[#C81E4A]" />
              <span>{BIRTHDAY_DATE_TEXT} · Token of Love</span>
            </div>

            <div className="flex items-center justify-center gap-2 mt-1">
              <Award className="w-5 h-5 text-[#C81E4A] shrink-0 hidden sm:block" />
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#5E132B] leading-tight">
                Happy Birthday, My Beloved Wife
              </h3>
            </div>

            <div className="mt-2.5 pt-2.5 border-t border-[#C58B7B]/25 max-w-xl mx-auto space-y-1.5">
              <p className="font-display italic text-base sm:text-lg font-semibold text-[#C81E4A]">
                {CARD_LETTER_LINES[0]}
              </p>
              <p className="font-display italic text-sm sm:text-lg text-[#5E132B] leading-snug">
                &ldquo;On this special day of {BIRTHDAY_DATE_TEXT}, this card is my forever token of love for you. From the day we first met, to holding your hand in marriage on 22 January 2025, and bringing you home with everyone&apos;s blessings—every heartbeat of mine belongs to you.&rdquo;
              </p>
              <p className="text-xs sm:text-sm text-[#6D2E42] leading-relaxed">
                No matter how many birthdays pass, I promise to stand beside you, protect your smile, and love you endlessly for my entire life.
              </p>
            </div>

            <div className="mt-3 pt-2.5 border-t border-[#C58B7B]/25 w-full max-w-xs flex flex-col items-center">
              <SilkBowIcon className="w-6 h-4 mb-0.5" />
              <p className="font-display italic text-xl font-semibold text-[#C81E4A]">
                Forever &amp; Always Yours, {certificate.signedBy} ❤️
              </p>
              <p className="text-[11px] text-[#9C576B]">
                {BIRTHDAY_DATE_TEXT} · Your Special Birthday
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={hasSavedOnce}
          onClick={handleSaveCard}
          className={`shrink-0 min-h-[44px] px-6 py-2 rounded-2xl text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
            hasSavedOnce
              ? 'bg-[#FCE7EF] text-[#5E132B] border border-[#C81E4A]/40 cursor-default'
              : 'tap-spotlight bg-[#C81E4A] hover:bg-[#A11539] text-white shadow-md'
          }`}
        >
          {hasSavedOnce ? (
            <>
              <Check className="w-4 h-4 text-[#C81E4A]" />
              <span>Birthday Love Card Saved!</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>Save Keepsake Card</span>
            </>
          )}
        </button>
      </div>
    </CardShell>
  );
}
