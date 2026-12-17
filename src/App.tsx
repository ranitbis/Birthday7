import { useState, useRef, useEffect, useCallback } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { WORLD_CONTENT } from './data/customContent';
import { MusicBoxPlayer } from './utils/musicBox';
import { IntroScreen } from './components/IntroScreen';
import { MemoriesSection } from './components/MemoriesSection';
import { MilestonesSection } from './components/MilestonesSection';
import { LoveLetterSection } from './components/LoveLetterSection';
import { KittyCornerSection } from './components/KittyCornerSection';
import { NightSkySection } from './components/NightSkySection';
import { VirtualHugSection } from './components/VirtualHugSection';
import { CoupleQuizSection } from './components/CoupleQuizSection';
import { ScratchCardSection } from './components/ScratchCardSection';
import { BirthdayCelebrationSection } from './components/BirthdayCelebrationSection';
import { MemoryCollageSection } from './components/MemoryCollageSection';
import { LongDistanceSection } from './components/LongDistanceSection';
import { KeepsakeCertificateSection } from './components/KeepsakeCertificateSection';
import { FinalSurpriseSection } from './components/FinalSurpriseSection';
import { VoiceMessageSection } from './components/VoiceMessageSection';

export default function App() {
  const [step, setStep] = useState<number>(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [hasExited, setHasExited] = useState(false);

  const musicRef = useRef<MusicBoxPlayer | null>(null);

  useEffect(() => {
    return () => {
      musicRef.current?.stop();
    };
  }, []);

  const startMusicOnGesture = useCallback(() => {
    if (!musicRef.current) {
      musicRef.current = new MusicBoxPlayer();
    }
    if (!musicRef.current.active) {
      setIsMusicPlaying(true);
      musicRef.current.play(
        () => setIsMusicPlaying(false),
        { loop: true, volume: 0.09 }
      );
    }
  }, []);

  const toggleMusic = useCallback(() => {
    if (!musicRef.current) {
      musicRef.current = new MusicBoxPlayer();
    }
    if (isMusicPlaying) {
      musicRef.current.stop();
      setIsMusicPlaying(false);
    } else {
      setIsMusicPlaying(true);
      musicRef.current.play(
        () => setIsMusicPlaying(false),
        { loop: true, volume: 0.09 }
      );
    }
  }, [isMusicPlaying]);

  const memoryCount = WORLD_CONTENT.memories.length; // 7
  const totalSteps = memoryCount + 13; // 20

  const goNext = () => setStep((s) => (s >= totalSteps ? 0 : s + 1));
  const goPrev = () => setStep((s) => Math.max(0, s - 1));
  const handleExit = () => {
    musicRef.current?.stop();
    setIsMusicPlaying(false);
    setHasExited(true);
    try {
      window.close();
    } catch {
      // Browsers may block closing tabs not opened via script; farewell view displays cleanly
    }
  };

  const handleIntroStart = () => {
    startMusicOnGesture();
    setStep(1);
  };

  if (hasExited) {
    return (
      <div className="h-[100dvh] w-full luxury-burgundy-canvas text-[#FFFBF7] overflow-hidden flex items-center justify-center p-6 text-center">
        <div className="max-w-md w-full rounded-3xl bg-[#3B0D1D]/90 border border-[#E6C4BA]/45 p-7 shadow-[0_24px_65px_-16px_rgba(0,0,0,0.65)]">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FFD6A5] mb-2">
            With Endless Love
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#FFFBF7]">
            Happy Birthday, {WORLD_CONTENT.recipientDisplay} ❤️
          </h1>
          <p className="mt-3 text-sm text-[#F8CEDE] leading-relaxed">
            Your birthday journey with {WORLD_CONTENT.senderName} is complete. You can safely close this page now.
          </p>
        </div>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="h-[100dvh] w-full bg-[#FFFBF7] text-[#3B0D1D] overflow-hidden">
        <AnimatePresence mode="wait">
          {step === 0 && <IntroScreen key="intro" onStart={handleIntroStart} />}

          {step >= 1 && step <= memoryCount && (
            <MemoriesSection
              key={`memory-${step}`}
              memory={WORLD_CONTENT.memories[step - 1]}
              isMusicPlaying={isMusicPlaying}
              onToggleMusic={toggleMusic}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {step === memoryCount + 1 && (
            <MilestonesSection
              key="milestones"
              milestones={WORLD_CONTENT.milestones}
              recipientDisplay={WORLD_CONTENT.recipientDisplay}
              senderName={WORLD_CONTENT.senderName}
              isMusicPlaying={isMusicPlaying}
              onToggleMusic={toggleMusic}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {step === memoryCount + 2 && (
            <LoveLetterSection
              key="letter"
              letterBody={WORLD_CONTENT.loveLetterBody}
              recipientDisplay={WORLD_CONTENT.recipientDisplay}
              senderName={WORLD_CONTENT.senderName}
              isMusicPlaying={isMusicPlaying}
              onToggleMusic={toggleMusic}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {step === memoryCount + 3 && (
            <KittyCornerSection
              key="kitty"
              recipientDisplay={WORLD_CONTENT.recipientDisplay}
              senderName={WORLD_CONTENT.senderName}
              loveReasons={WORLD_CONTENT.loveReasons}
              loveCoupons={WORLD_CONTENT.loveCoupons}
              isMusicPlaying={isMusicPlaying}
              onToggleMusic={toggleMusic}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {step === memoryCount + 4 && (
            <NightSkySection
              key="nightsky"
              starWishes={WORLD_CONTENT.starWishes}
              recipientDisplay={WORLD_CONTENT.recipientDisplay}
              isMusicPlaying={isMusicPlaying}
              onToggleMusic={toggleMusic}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {step === memoryCount + 5 && (
            <VirtualHugSection
              key="hug"
              recipientDisplay={WORLD_CONTENT.recipientDisplay}
              senderName={WORLD_CONTENT.senderName}
              isMusicPlaying={isMusicPlaying}
              onToggleMusic={toggleMusic}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {step === memoryCount + 6 && (
            <CoupleQuizSection
              key="quiz"
              questions={WORLD_CONTENT.coupleQuiz}
              recipientDisplay={WORLD_CONTENT.recipientDisplay}
              isMusicPlaying={isMusicPlaying}
              onToggleMusic={toggleMusic}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {step === memoryCount + 7 && (
            <ScratchCardSection
              key="scratch"
              secrets={WORLD_CONTENT.scratchSecrets}
              senderName={WORLD_CONTENT.senderName}
              isMusicPlaying={isMusicPlaying}
              onToggleMusic={toggleMusic}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {step === memoryCount + 8 && (
            <BirthdayCelebrationSection
              key="celebration"
              recipientName={WORLD_CONTENT.recipientName}
              senderName={WORLD_CONTENT.senderName}
              isMusicPlaying={isMusicPlaying}
              onToggleMusic={toggleMusic}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {step === memoryCount + 9 && (
            <MemoryCollageSection
              key="slideshow"
              memories={WORLD_CONTENT.memories}
              recipientDisplay={WORLD_CONTENT.recipientDisplay}
              isMusicPlaying={isMusicPlaying}
              onToggleMusic={toggleMusic}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {step === memoryCount + 10 && (
            <LongDistanceSection
              key="story"
              recipientDisplay={WORLD_CONTENT.recipientDisplay}
              senderName={WORLD_CONTENT.senderName}
              senderCity={WORLD_CONTENT.senderCity}
              senderTimezone={WORLD_CONTENT.senderTimezone}
              recipientCity={WORLD_CONTENT.recipientCity}
              recipientTimezone={WORLD_CONTENT.recipientTimezone}
              nextMeetingLabel={WORLD_CONTENT.nextMeetingLabel}
              nextMeetingDate={WORLD_CONTENT.nextMeetingDate}
              isMusicPlaying={isMusicPlaying}
              onToggleMusic={toggleMusic}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {step === memoryCount + 11 && (
            <FinalSurpriseSection
              key="surprise"
              recipientDisplay={WORLD_CONTENT.recipientDisplay}
              senderName={WORLD_CONTENT.senderName}
              isMusicPlaying={isMusicPlaying}
              onToggleMusic={toggleMusic}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {step === memoryCount + 12 && (
            <VoiceMessageSection
              key="voice"
              recipientDisplay={WORLD_CONTENT.recipientDisplay}
              senderName={WORLD_CONTENT.senderName}
              voiceNoteUrl={WORLD_CONTENT.voiceNoteUrl}
              isMusicPlaying={isMusicPlaying}
              onToggleMusic={toggleMusic}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {step === memoryCount + 13 && (
            <KeepsakeCertificateSection
              key="certificate"
              certificate={WORLD_CONTENT.certificate}
              isMusicPlaying={isMusicPlaying}
              onToggleMusic={toggleMusic}
              onPrev={goPrev}
              onExit={handleExit}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
