import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  Sparkles,
  Flower2,
  Smile,
  Ticket,
  BookHeart,
  Check,
  ChevronRight,
} from 'lucide-react';
import { ASSETS, KITTY_MESSAGES, LoveCoupon } from '../data/customContent';
import { CardShell } from './CardShell';
import {
  ResilientArtImage,
  SilkBowIcon,
  FloatingHeartsBurst,
  StarSparkleIcon,
} from './Decorations';

interface KittyCornerSectionProps {
  recipientDisplay: string;
  senderName: string;
  loveReasons: string[];
  loveCoupons: LoveCoupon[];
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onPrev: () => void;
  onNext: () => void;
}

type KittyTab = 'kitty' | 'jar' | 'coupons';
type ReactionMode = 'idle' | 'headpat' | 'kiss' | 'teddy' | 'boop' | 'roses';

const REACTION_TEXT: Record<ReactionMode, string> = {
  idle: 'Tap the glowing button below!',
  headpat: 'Purr~ Gentle headpats make me the happiest birthday kitty!',
  kiss: 'Mwah! Sending a sweet cherry-red kiss straight to you!',
  teddy: 'Snuggled up tight with teddy and roses, just like Ranit wishes he could!',
  boop: 'Boop! Cute little nose wiggle and a blush just for my princess!',
  roses: 'Showering my lovely wife in blush roses and golden sparkles!',
};

const KITTY_STEPS: Array<{ key: Exclude<ReactionMode, 'idle'>; label: string }> = [
  { key: 'headpat', label: 'Headpats' },
  { key: 'kiss', label: 'Send Kiss' },
  { key: 'teddy', label: 'Cuddle' },
  { key: 'boop', label: 'Boop' },
  { key: 'roses', label: 'Roses' },
];

export function KittyCornerSection({
  recipientDisplay,
  senderName,
  loveReasons,
  loveCoupons,
  isMusicPlaying,
  onToggleMusic,
  onPrev,
  onNext,
}: KittyCornerSectionProps) {
  const [activeTab, setActiveTab] = useState<KittyTab>('kitty');
  const [mode, setMode] = useState<ReactionMode>('idle');
  const [activeCompanion, setActiveCompanion] = useState<'heart' | 'teddy'>('heart');
  const [clickedReactions, setClickedReactions] = useState<Record<string, boolean>>({});
  const [pulledNote, setPulledNote] = useState(false);
  const [messageIdx, setMessageIdx] = useState(0);
  const [affectionCount, setAffectionCount] = useState(0);
  const [heartBurst, setHeartBurst] = useState(0);
  const [jarIndex, setJarIndex] = useState(0);
  const [couponIndex, setCouponIndex] = useState(0);
  const [redeemedIds, setRedeemedIds] = useState<Record<string, boolean>>({});

  const nextKittyAction = KITTY_STEPS.find((s) => !clickedReactions[s.key]);
  const allKittyDone = !nextKittyAction;
  const allCouponsClaimed = loveCoupons.every((c) => redeemedIds[c.id]);
  const allCompleted = allKittyDone && pulledNote && allCouponsClaimed;

  const currentCoupon = loveCoupons[couponIndex] ?? loveCoupons[0];
  const isCurrentRedeemed = !!redeemedIds[currentCoupon.id];
  const hasNextCoupon = couponIndex < loveCoupons.length - 1;

  // Exact next instruction & single spotlight target across Kitty -> Love Jar -> 4 Promises
  let guideHint = '';
  let spotlightTab: KittyTab | null = null;
  let spotlightKittyKey: string | null = null;
  let spotlightOpenJarBtn = false;
  let spotlightPullJar = false;
  let spotlightOpenPromisesBtn = false;
  let spotlightRedeem = false;
  let spotlightNextPromise = false;

  if (!allKittyDone && nextKittyAction) {
    if (activeTab !== 'kitty') {
      spotlightTab = 'kitty';
      guideHint = "Tap the glowing 'Kitty' tab above ↑";
    } else {
      spotlightKittyKey = nextKittyAction.key;
      guideHint = `Tap the glowing '${nextKittyAction.label}' button ↑`;
    }
  } else if (!pulledNote) {
    if (activeTab === 'kitty') {
      spotlightOpenJarBtn = true;
      guideHint = "All Kitty reactions done! Tap 'Open Love Jar →' above ↑";
    } else if (activeTab !== 'jar') {
      spotlightTab = 'jar';
      guideHint = "Tap the glowing 'Love Jar' tab above ↑";
    } else {
      spotlightPullJar = true;
      guideHint = "Tap the glowing 'Pull a Love Note' button ↑";
    }
  } else if (!allCouponsClaimed) {
    if (activeTab === 'jar') {
      spotlightOpenPromisesBtn = true;
      guideHint = "Sweet! Now tap 'Open My 4 Promises →' above ↑";
    } else if (activeTab !== 'coupons') {
      spotlightTab = 'coupons';
      guideHint = "Tap the glowing 'Promises' tab above ↑";
    } else if (!isCurrentRedeemed) {
      spotlightRedeem = true;
      guideHint = "Tap 'Accept Promise' to unlock the next promise ↑";
    } else if (hasNextCoupon) {
      spotlightNextPromise = true;
      guideHint = "Tap 'Next Promise →' to read the next one ↑";
    }
  }

  const triggerReaction = (
    nextMode: Exclude<ReactionMode, 'idle'>,
    companion?: 'heart' | 'teddy'
  ) => {
    setMode(nextMode);
    setClickedReactions((prev) => ({ ...prev, [nextMode]: true }));
    if (companion) setActiveCompanion(companion);
    setAffectionCount((c) => c + 1);
    setMessageIdx((i) => (i + 1) % KITTY_MESSAGES.length);
    setHeartBurst((b) => b + 1);
  };

  const handlePullNote = () => {
    setPulledNote(true);
    setJarIndex((i) => (i + 1) % loveReasons.length);
    setHeartBurst((b) => b + 1);
  };

  const handleAcceptPromise = (id: string) => {
    setRedeemedIds((prev) => ({ ...prev, [id]: true }));
    setHeartBurst((b) => b + 1);
  };

  const handleNextPromise = () => {
    if (hasNextCoupon) {
      setCouponIndex((i) => i + 1);
    }
  };

  const getMotionVariant = () => {
    switch (mode) {
      case 'headpat':
        return { y: [0, -10, 0, -6, 0], rotate: [0, -3, 3, -2, 0] };
      case 'kiss':
        return { scale: [1, 1.07, 0.98, 1.04, 1], y: [0, -8, 0] };
      case 'teddy':
        return { rotate: [-4, 4, -3, 0], scale: [1, 1.04, 1] };
      case 'boop':
        return { scale: [1, 0.94, 1.08, 1] };
      case 'roses':
        return { y: [0, -12, 0], scale: [1, 1.05, 1] };
      default:
        return { y: 0, rotate: 0, scale: 1 };
    }
  };

  return (
    <CardShell
      title="Kitty Corner"
      onPrev={onPrev}
      onNext={onNext}
      isMusicPlaying={isMusicPlaying}
      onToggleMusic={onToggleMusic}
      nextDisabled={!allCompleted}
      nextHint={guideHint}
      readyHint="All 4 promises accepted! Tap 'Next' below ↓"
    >
      <FloatingHeartsBurst triggerKey={heartBurst} count={12} />

      <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-hidden">
        <div className="shrink-0 flex justify-center">
          <div className="inline-flex items-center p-1 rounded-2xl bg-[#FCE7EF]/85 border border-[#C58B7B]/25 gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('kitty')}
              className={`min-h-[38px] px-3 sm:px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap ${
                spotlightTab === 'kitty' ? 'tap-spotlight bg-[#FFFBF7] text-[#C81E4A]' : ''
              } ${
                activeTab === 'kitty'
                  ? 'bg-[#FFFBF7] text-[#5E132B] shadow-sm'
                  : 'text-[#7A3B4E] hover:text-[#5E132B]'
              }`}
            >
              {allKittyDone && <Check className="w-3.5 h-3.5 text-[#C81E4A]" />}
              <span>Kitty</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('jar')}
              className={`min-h-[38px] px-3 sm:px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap ${
                spotlightTab === 'jar' ? 'tap-spotlight bg-[#FFFBF7] text-[#C81E4A]' : ''
              } ${
                activeTab === 'jar'
                  ? 'bg-[#FFFBF7] text-[#5E132B] shadow-sm'
                  : 'text-[#7A3B4E] hover:text-[#5E132B]'
              }`}
            >
              {pulledNote ? (
                <Check className="w-3.5 h-3.5 text-[#C81E4A]" />
              ) : (
                <BookHeart className="w-3.5 h-3.5 text-[#C81E4A]" />
              )}
              <span>Love Jar</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('coupons')}
              className={`min-h-[38px] px-3 sm:px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap ${
                spotlightTab === 'coupons' ? 'tap-spotlight bg-[#FFFBF7] text-[#C81E4A]' : ''
              } ${
                activeTab === 'coupons'
                  ? 'bg-[#FFFBF7] text-[#5E132B] shadow-sm'
                  : 'text-[#7A3B4E] hover:text-[#5E132B]'
              }`}
            >
              {allCouponsClaimed ? (
                <Check className="w-3.5 h-3.5 text-[#C81E4A]" />
              ) : (
                <Ticket className="w-3.5 h-3.5 text-[#C81E4A]" />
              )}
              <span>Promises</span>
            </button>
          </div>
        </div>

        {activeTab === 'kitty' && (
          <div className="flex-1 min-h-0 flex flex-col items-center justify-between gap-2">
            <div className="shrink-0 inline-flex items-center p-0.5 rounded-xl bg-[#FFF5F7] border border-[#C58B7B]/20">
              <button
                type="button"
                onClick={() => setActiveCompanion('heart')}
                className={`min-h-[30px] px-3 rounded-lg text-[11px] font-medium transition-all ${
                  activeCompanion === 'heart'
                    ? 'bg-[#FCE7EF] text-[#5E132B] font-semibold'
                    : 'text-[#7A3B4E]'
                }`}
              >
                Sweet Smile
              </button>
              <button
                type="button"
                onClick={() => setActiveCompanion('teddy')}
                className={`min-h-[30px] px-3 rounded-lg text-[11px] font-medium transition-all ${
                  activeCompanion === 'teddy'
                    ? 'bg-[#FCE7EF] text-[#5E132B] font-semibold'
                    : 'text-[#7A3B4E]'
                }`}
              >
                My Princess
              </button>
            </div>

            <div className="flex-1 min-h-0 w-full max-w-xl rounded-3xl bg-gradient-to-br from-[#FFFDFB] via-[#FFF4F7] to-[#FCE7EF] border border-[#C58B7B]/40 p-3.5 sm:p-5 flex flex-col items-center justify-center text-center shadow-[0_18px_45px_-20px_rgba(94,19,43,0.24)] relative overflow-hidden">
              <StarSparkleIcon className="w-4 h-4 absolute top-4 left-5 opacity-60" color="#C58B7B" />
              <StarSparkleIcon className="w-5 h-5 absolute top-6 right-6 opacity-70" color="#C81E4A" />

              <motion.button
                key={`${activeCompanion}-${affectionCount}`}
                type="button"
                onClick={() => triggerReaction('headpat')}
                animate={getMotionVariant()}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                aria-label="Tap portrait for a cute reaction"
                className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full p-1.5 bg-gradient-to-br from-[#E6C4BA] via-[#F8CEDE] to-[#C81E4A]/50 shadow-lg cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E4A]"
              >
                <div className="w-full h-full rounded-full overflow-hidden border-4 border-[#FFFBF7]">
                  <ResilientArtImage
                    src={
                      activeCompanion === 'heart'
                        ? ASSETS.anushkaCornerOne
                        : ASSETS.anushkaCornerTwo
                    }
                    className={
                      activeCompanion === 'heart'
                        ? '-rotate-90 scale-[1.35] object-[50%_50%]'
                        : 'object-[50%_22%]'
                    }
                    alt="My lovely wife smiling warmly"
                    fallbackTitle="My Lovely Wife"
                  />
                </div>

                {mode !== 'idle' && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.6, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="absolute -bottom-1 right-2 w-8 h-8 rounded-full bg-[#C81E4A] text-white flex items-center justify-center shadow-md border-2 border-[#FFFBF7]"
                    aria-hidden="true"
                  >
                    <Heart className="w-4 h-4 fill-current" />
                  </motion.span>
                )}
              </motion.button>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`${mode}-${affectionCount}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="mt-2.5 max-w-md"
                >
                  <p className="text-[11px] sm:text-xs font-semibold text-[#C81E4A]">
                    {REACTION_TEXT[mode]}
                  </p>
                  <blockquote className="font-display italic text-base sm:text-xl font-medium text-[#5E132B] mt-1 leading-snug line-clamp-2">
                    &ldquo;{KITTY_MESSAGES[messageIdx]}&rdquo;
                  </blockquote>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="shrink-0 flex flex-wrap items-center justify-center gap-2 max-w-xl">
              <button
                type="button"
                disabled={!!clickedReactions.headpat}
                onClick={() => triggerReaction('headpat', 'heart')}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  clickedReactions.headpat
                    ? 'bg-[#FCE7EF]/70 border-[#C81E4A]/35 text-[#5E132B] cursor-default'
                    : 'bg-[#FFFDFB] hover:bg-[#FCE7EF] border-[#C58B7B]/35 text-[#5E132B]'
                } ${spotlightKittyKey === 'headpat' ? 'tap-spotlight' : ''}`}
              >
                {clickedReactions.headpat ? (
                  <Check className="w-3.5 h-3.5 text-[#C81E4A]" />
                ) : (
                  <Smile className="w-3.5 h-3.5 text-[#C81E4A]" />
                )}
                <span>Headpats</span>
              </button>
              <button
                type="button"
                disabled={!!clickedReactions.kiss}
                onClick={() => triggerReaction('kiss', 'heart')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  clickedReactions.kiss
                    ? 'bg-[#FCE7EF]/70 border border-[#C81E4A]/35 text-[#5E132B] cursor-default'
                    : 'bg-[#C81E4A] hover:bg-[#A11539] text-white shadow-sm'
                } ${spotlightKittyKey === 'kiss' ? 'tap-spotlight' : ''}`}
              >
                {clickedReactions.kiss ? (
                  <Check className="w-3.5 h-3.5 text-[#C81E4A]" />
                ) : (
                  <Heart className="w-3.5 h-3.5 fill-current" />
                )}
                <span>Send Kiss</span>
              </button>
              <button
                type="button"
                disabled={!!clickedReactions.teddy}
                onClick={() => triggerReaction('teddy', 'teddy')}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  clickedReactions.teddy
                    ? 'bg-[#FCE7EF]/70 border-[#C81E4A]/35 text-[#5E132B] cursor-default'
                    : 'bg-[#FFFDFB] hover:bg-[#FCE7EF] border-[#C58B7B]/35 text-[#5E132B]'
                } ${spotlightKittyKey === 'teddy' ? 'tap-spotlight' : ''}`}
              >
                {clickedReactions.teddy ? (
                  <Check className="w-3.5 h-3.5 text-[#C81E4A]" />
                ) : (
                  <SilkBowIcon className="w-3.5 h-3" />
                )}
                <span>Cuddle</span>
              </button>
              <button
                type="button"
                disabled={!!clickedReactions.boop}
                onClick={() => triggerReaction('boop')}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  clickedReactions.boop
                    ? 'bg-[#FCE7EF]/70 border-[#C81E4A]/35 text-[#5E132B] cursor-default'
                    : 'bg-[#FFFDFB] hover:bg-[#FCE7EF] border-[#C58B7B]/35 text-[#5E132B]'
                } ${spotlightKittyKey === 'boop' ? 'tap-spotlight' : ''}`}
              >
                {clickedReactions.boop ? (
                  <Check className="w-3.5 h-3.5 text-[#C81E4A]" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-[#C58B7B]" />
                )}
                <span>Boop</span>
              </button>
              <button
                type="button"
                disabled={!!clickedReactions.roses}
                onClick={() => triggerReaction('roses', 'teddy')}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  clickedReactions.roses
                    ? 'bg-[#FCE7EF]/70 border-[#C81E4A]/35 text-[#5E132B] cursor-default'
                    : 'bg-[#FFFDFB] hover:bg-[#FCE7EF] border-[#C58B7B]/35 text-[#5E132B]'
                } ${spotlightKittyKey === 'roses' ? 'tap-spotlight' : ''}`}
              >
                {clickedReactions.roses ? (
                  <Check className="w-3.5 h-3.5 text-[#C81E4A]" />
                ) : (
                  <Flower2 className="w-3.5 h-3.5 text-[#C81E4A]" />
                )}
                <span>Roses</span>
              </button>

              {allKittyDone && (
                <button
                  type="button"
                  onClick={() => setActiveTab('jar')}
                  className={`min-h-[38px] px-4 py-1.5 rounded-xl bg-[#5E132B] hover:bg-[#3B0D1D] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                    spotlightOpenJarBtn ? 'tap-spotlight' : ''
                  }`}
                >
                  <span>Open Love Jar</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {activeTab === 'jar' && (
          <div className="flex-1 min-h-0 flex items-center justify-center">
            <div className="w-full max-w-xl rounded-3xl bg-gradient-to-b from-[#FFFDFB] to-[#FFF2F6] border border-[#C58B7B]/40 p-5 sm:p-8 text-center shadow-[0_18px_40px_-20px_rgba(94,19,43,0.22)]">
              <SilkBowIcon className="w-9 h-7 mx-auto mb-2" />
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#5E132B]">
                Jar of Little Love Notes for {recipientDisplay}
              </h3>

              <AnimatePresence mode="wait">
                <motion.div
                  key={jarIndex}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="mt-4 rounded-2xl bg-[#FFFBF7] border border-[#C58B7B]/30 p-5 sm:p-7 shadow-inner min-h-[115px] flex items-center justify-center"
                >
                  <p className="font-display italic text-xl sm:text-2xl text-[#5E132B] leading-relaxed">
                    &ldquo;{loveReasons[jarIndex % loveReasons.length]}&rdquo;
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  disabled={pulledNote}
                  onClick={handlePullNote}
                  className={`min-h-[44px] px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                    pulledNote
                      ? 'bg-[#FCE7EF] text-[#5E132B] border border-[#C81E4A]/40 cursor-default'
                      : spotlightPullJar
                      ? 'tap-spotlight bg-[#C81E4A] hover:bg-[#A11539] text-white shadow-md'
                      : 'bg-[#C81E4A] hover:bg-[#A11539] text-white shadow-md'
                  }`}
                >
                  {pulledNote ? (
                    <Check className="w-4 h-4 text-[#C81E4A]" />
                  ) : (
                    <Heart className="w-4 h-4 fill-current" />
                  )}
                  <span>{pulledNote ? 'Love Note Opened' : 'Pull a Love Note'}</span>
                </button>

                {pulledNote && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('coupons')}
                    className={`min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#5E132B] hover:bg-[#3B0D1D] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${
                      spotlightOpenPromisesBtn ? 'tap-spotlight' : 'shadow-md'
                    }`}
                  >
                    <span>Open My 4 Promises</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'coupons' && (
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 py-1">
            <div className="shrink-0 text-center">
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#5E132B]">
                My Sacred Promises to You
              </h3>
              <p className="text-xs text-[#7A3B4E]">
                Accept each promise from {senderName} one by one
              </p>
            </div>

            <div className="w-full max-w-md flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentCoupon.id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.24 }}
                  className={`w-full rounded-3xl p-5 sm:p-7 border flex flex-col justify-between gap-4 transition-colors ${
                    isCurrentRedeemed
                      ? 'bg-[#FCE7EF]/75 border-[#C81E4A]/45'
                      : 'bg-[#FFFDFB] border-[#C58B7B]/40 shadow-[0_16px_36px_-16px_rgba(94,19,43,0.22)]'
                  }`}
                >
                  <div>
                    <span className="text-xs font-semibold text-[#C81E4A]">
                      {currentCoupon.validity}
                    </span>
                    <h4 className="font-display text-2xl sm:text-3xl font-semibold text-[#5E132B] mt-1 leading-tight">
                      {currentCoupon.title}
                    </h4>
                    <p className="text-sm text-[#6D2E42] mt-2 leading-relaxed">
                      {currentCoupon.detail}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      disabled={isCurrentRedeemed}
                      onClick={() => handleAcceptPromise(currentCoupon.id)}
                      className={`min-h-[46px] w-full rounded-2xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                        spotlightRedeem ? 'tap-spotlight' : ''
                      } ${
                        isCurrentRedeemed
                          ? 'bg-[#5E132B] text-[#FFFBF7] cursor-default'
                          : 'bg-[#C81E4A] hover:bg-[#A11539] text-white'
                      }`}
                    >
                      {isCurrentRedeemed ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Promise Accepted with Love</span>
                        </>
                      ) : (
                        <>
                          <Heart className="w-4 h-4 fill-current" />
                          <span>Accept Promise</span>
                        </>
                      )}
                    </button>

                    {isCurrentRedeemed && hasNextCoupon && (
                      <button
                        type="button"
                        onClick={handleNextPromise}
                        className={`min-h-[44px] w-full rounded-2xl bg-[#C81E4A] hover:bg-[#A11539] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                          spotlightNextPromise ? 'tap-spotlight' : ''
                        }`}
                      >
                        <span>Next Promise</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </CardShell>
  );
}
