import { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { Heart, Send, Flower2, Sun, Moon, CalendarHeart, Check } from 'lucide-react';
import { ASSETS } from '../data/customContent';
import { CardShell } from './CardShell';
import { ResilientArtImage, SilkBowIcon } from './Decorations';

interface LongDistanceSectionProps {
  recipientDisplay: string;
  senderName: string;
  senderCity: string;
  senderTimezone: string;
  recipientCity: string;
  recipientTimezone: string;
  nextMeetingLabel: string;
  nextMeetingDate?: string;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onPrev: () => void;
  onNext: () => void;
}

interface FlyingItem {
  id: number;
  direction: 'left-to-right' | 'right-to-left';
  kind: 'heart' | 'rose';
}

function getCityClock(timezone: string): { time: string; isDay: boolean } {
  try {
    const now = new Date();
    const time = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(now);
    const hourStr = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: 'numeric',
      hour12: false,
    }).format(now);
    const hour = Number(hourStr);
    return { time, isDay: hour >= 6 && hour < 19 };
  } catch {
    return { time: '--:--', isDay: true };
  }
}

export function LongDistanceSection({
  recipientDisplay,
  senderName,
  senderCity,
  senderTimezone,
  recipientCity,
  recipientTimezone,
  nextMeetingLabel,
  nextMeetingDate,
  isMusicPlaying,
  onToggleMusic,
  onPrev,
  onNext,
}: LongDistanceSectionProps) {
  const [flyingItems, setFlyingItems] = useState<FlyingItem[]>([]);
  const [clickedActions, setClickedActions] = useState<{
    heart: boolean;
    roses: boolean;
    hug: boolean;
  }>({ heart: false, roses: false, hug: false });
  const [, setTick] = useState(0);

  const spawnItem = useCallback(
    (direction: 'left-to-right' | 'right-to-left', kind: 'heart' | 'rose') => {
      const id = Date.now() + Math.random();
      setFlyingItems((prev) => [...prev.slice(-10), { id, direction, kind }]);
    },
    []
  );

  useEffect(() => {
    const autoHeart = window.setInterval(() => {
      spawnItem('left-to-right', 'heart');
    }, 2200);
    const clockTick = window.setInterval(() => setTick((t) => t + 1), 30000);
    return () => {
      window.clearInterval(autoHeart);
      window.clearInterval(clockTick);
    };
  }, [spawnItem]);

  const senderClock = getCityClock(senderTimezone);
  const recipientClock = getCityClock(recipientTimezone);
  const allClicked = clickedActions.heart && clickedActions.roses && clickedActions.hug;

  const spotlightKey: 'heart' | 'roses' | 'hug' | null = !clickedActions.heart
    ? 'heart'
    : !clickedActions.roses
    ? 'roses'
    : !clickedActions.hug
    ? 'hug'
    : null;

  const distanceGuideHint =
    spotlightKey === 'heart'
      ? "Step 1: Tap the glowing 'Send Heart' button above ↑"
      : spotlightKey === 'roses'
      ? "Step 2: Tap the glowing 'Roses' button above ↑"
      : "Step 3: Tap the glowing 'Hug Back' button above ↑";

  const daysUntilMeet = (() => {
    if (!nextMeetingDate) return null;
    const target = new Date(`${nextMeetingDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.ceil((target.getTime() - today.getTime()) / 86400000);
  })();

  return (
    <CardShell
      title="Our Little Story"
      onPrev={onPrev}
      onNext={onNext}
      darkTheme
      isMusicPlaying={isMusicPlaying}
      onToggleMusic={onToggleMusic}
      nextDisabled={!allClicked}
      nextHint={distanceGuideHint}
      readyHint="All love sent across the miles! Tap 'Next' below ↓"
    >
      <div className="flex-1 min-h-0 flex items-center justify-center text-center overflow-hidden">
        <div className="w-full max-w-3xl rounded-3xl bg-[#4A0E22]/78 border border-[#C58B7B]/40 p-4 sm:p-6 shadow-2xl relative overflow-hidden flex flex-col gap-2.5 sm:gap-3.5">
          <div className="flex items-center justify-center gap-2 text-xs font-medium text-[#F8CEDE]/85">
            <SilkBowIcon className="w-5 h-4" color="#F8CEDE" accent="#C81E4A" />
            <span>
              {senderName} &amp; {recipientDisplay}
            </span>
          </div>

          <h3 className="font-display italic text-xl sm:text-3xl font-semibold text-[#FFFBF7] leading-tight text-balance max-w-2xl mx-auto">
            &ldquo;Even if we are miles apart, my heart is always with you.&rdquo;
          </h3>

          <div className="grid grid-cols-2 gap-2.5 max-w-md w-full mx-auto">
            <div className="rounded-2xl bg-[#3B0D1D]/78 border border-[#C58B7B]/25 px-3.5 py-2 text-left">
              <div className="flex items-center justify-between text-[11px] text-[#F8CEDE]/80">
                <span className="truncate">{senderCity}</span>
                {senderClock.isDay ? (
                  <Sun className="w-3.5 h-3.5 text-[#FFD166] shrink-0" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-[#F8CEDE] shrink-0" />
                )}
              </div>
              <p className="font-display text-lg sm:text-2xl font-semibold text-white tabular-nums">
                {senderClock.time}
              </p>
            </div>

            <div className="rounded-2xl bg-[#3B0D1D]/78 border border-[#C58B7B]/25 px-3.5 py-2 text-left">
              <div className="flex items-center justify-between text-[11px] text-[#F8CEDE]/80">
                <span className="truncate">{recipientCity}</span>
                {recipientClock.isDay ? (
                  <Sun className="w-3.5 h-3.5 text-[#FFD166] shrink-0" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-[#F8CEDE] shrink-0" />
                )}
              </div>
              <p className="font-display text-lg sm:text-2xl font-semibold text-white tabular-nums">
                {recipientClock.time}
              </p>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-[#C58B7B]/40 w-full h-[26dvh] sm:h-[33dvh] max-h-[270px] bg-[#2B0813] shadow-inner">
            <ResilientArtImage
              src={ASSETS.anushkaHoldingHands}
              fit="contain"
              className="bg-[#2B0813]"
              alt="Holding hands together under warm festive lights"
              fallbackTitle="Always Hand in Hand"
            />

            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              aria-hidden="true"
            >
              {flyingItems.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{
                    opacity: 0,
                    x: item.direction === 'left-to-right' ? '-24%' : '24%',
                    y: 8,
                    scale: 0.7,
                  }}
                  animate={{
                    opacity: [0, 1, 1, 0],
                    x: item.direction === 'left-to-right' ? '24%' : '-24%',
                    y: [-4, -18, 0],
                    scale: [0.8, 1.35, 0.9],
                  }}
                  transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                  onAnimationComplete={() =>
                    setFlyingItems((prev) => prev.filter((h) => h.id !== item.id))
                  }
                  className="absolute"
                >
                  {item.kind === 'rose' ? (
                    <Flower2 className="w-7 h-7 text-[#F8CEDE] drop-shadow-[0_0_10px_rgba(248,206,222,0.85)]" />
                  ) : (
                    <Heart className="w-7 h-7 text-[#FF4D79] fill-[#FF4D79] drop-shadow-[0_0_10px_rgba(255,77,121,0.85)]" />
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          {daysUntilMeet !== null && (
            <div className="inline-flex items-center justify-center gap-2 text-xs font-medium text-[#FCE7EF]">
              <CalendarHeart className="w-4 h-4 text-[#F8CEDE]" />
              <span>
                {daysUntilMeet > 0
                  ? `${daysUntilMeet} days ${nextMeetingLabel.toLowerCase()}`
                  : 'Counting every heartbeat until we meet'}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              disabled={clickedActions.heart}
              onClick={() => {
                spawnItem('left-to-right', 'heart');
                setClickedActions((prev) => ({ ...prev, heart: true }));
              }}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                clickedActions.heart
                  ? 'bg-white/15 border border-[#F8CEDE]/35 text-[#F8CEDE] cursor-default'
                  : 'bg-[#C81E4A] hover:bg-[#D92757] text-white shadow-md'
              } ${spotlightKey === 'heart' ? 'tap-spotlight-dark' : ''}`}
            >
              {clickedActions.heart ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>Send Heart</span>
            </button>

            <button
              type="button"
              disabled={clickedActions.roses}
              onClick={() => {
                spawnItem('left-to-right', 'rose');
                setClickedActions((prev) => ({ ...prev, roses: true }));
              }}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                clickedActions.roses
                  ? 'bg-white/15 border-[#F8CEDE]/35 text-[#F8CEDE] cursor-default'
                  : 'bg-white/12 hover:bg-white/20 border-[#F8CEDE]/35 text-[#FFFBF7]'
              } ${spotlightKey === 'roses' ? 'tap-spotlight-dark' : ''}`}
            >
              {clickedActions.roses ? (
                <Check className="w-3.5 h-3.5 text-[#F8CEDE]" />
              ) : (
                <Flower2 className="w-3.5 h-3.5 text-[#F8CEDE]" />
              )}
              <span>Roses</span>
            </button>

            <button
              type="button"
              disabled={clickedActions.hug}
              onClick={() => {
                spawnItem('right-to-left', 'heart');
                setClickedActions((prev) => ({ ...prev, hug: true }));
              }}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                clickedActions.hug
                  ? 'bg-white/15 border-[#F8CEDE]/35 text-[#F8CEDE] cursor-default'
                  : 'bg-white/12 hover:bg-white/20 border-[#F8CEDE]/35 text-[#FFFBF7]'
              } ${spotlightKey === 'hug' ? 'tap-spotlight-dark' : ''}`}
            >
              {clickedActions.hug ? (
                <Check className="w-3.5 h-3.5 text-[#F8CEDE]" />
              ) : (
                <Heart className="w-3.5 h-3.5 text-[#F8CEDE] fill-current" />
              )}
              <span>Hug Back</span>
            </button>
          </div>
        </div>
      </div>
    </CardShell>
  );
}
