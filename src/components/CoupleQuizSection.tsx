import { FormEvent, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, ChevronRight, Sparkles, Check, CalendarHeart, Send, Lock } from 'lucide-react';
import { QuizQuestion } from '../data/customContent';
import { CardShell } from './CardShell';
import { FloatingEmojiBurst, SilkBowIcon } from './Decorations';

interface CoupleQuizSectionProps {
  questions: QuizQuestion[];
  recipientDisplay: string;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onPrev: () => void;
  onNext: () => void;
}

function isCorrectRelationshipDate(raw: string): boolean {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/,/g, ' ')
    .replace(/\s+/g, ' ');

  if (!cleaned) return false;

  if (/^(0?4)(st|nd|rd|th)?[\s./-]*(march|mar)[\s./-]*2024$/.test(cleaned)) {
    return true;
  }
  if (/^(march|mar)[\s./-]*(0?4)(st|nd|rd|th)?[\s./-]*2024$/.test(cleaned)) {
    return true;
  }
  if (/^0?4[/.\-\s]+0?3[/.\-\s]+2024$/.test(cleaned)) {
    return true;
  }
  if (/^2024[/.\-\s]+0?3[/.\-\s]+0?4$/.test(cleaned)) {
    return true;
  }

  return false;
}

export function CoupleQuizSection({
  questions,
  recipientDisplay,
  isMusicPlaying,
  onToggleMusic,
  onPrev,
  onNext,
}: CoupleQuizSectionProps) {
  const [qIdx, setQIdx] = useState(0);
  // Once an option is clicked on any question, it is locked permanently and cannot be changed
  const [chosenOptionMap, setChosenOptionMap] = useState<Record<string, string>>({});
  const [dateSubmitted, setDateSubmitted] = useState(false);
  const [dateInput, setDateInput] = useState('');
  const [feedbackMap, setFeedbackMap] = useState<Record<string, { type: 'happy' | 'sad'; text: string }>>({});
  const [emojiBurstKey, setEmojiBurstKey] = useState(0);
  const [emojiMood, setEmojiMood] = useState<'happy' | 'sad'>('happy');

  const current = questions[qIdx] ?? questions[0];
  const chosenOption = chosenOptionMap[current.id] ?? null;

  const isQuestionFinished = (q: QuizQuestion): boolean => {
    const chosen = chosenOptionMap[q.id];
    if (!chosen) return false;
    if (q.requiresDateInput && chosen === q.correctOption) {
      return dateSubmitted;
    }
    return true;
  };

  const isCurrentFinished = isQuestionFinished(current);
  const isWaitingForDateInput =
    !!current.requiresDateInput && chosenOption === current.correctOption && !dateSubmitted;
  const allFinished = questions.every(isQuestionFinished);
  const feedback = feedbackMap[current.id] ?? null;

  let quizGuideHint = 'Tap an answer choice above (locked once chosen) ↑';
  if (isWaitingForDateInput) {
    quizGuideHint = 'Type our relationship start date & tap "Submit Date" above ↑';
  } else if (isCurrentFinished && !allFinished) {
    quizGuideHint = 'Tap the glowing "Next Question" button above ↑';
  }

  const triggerBurst = (mood: 'happy' | 'sad') => {
    setEmojiMood(mood);
    setEmojiBurstKey((prev) => prev + 1);
  };

  const handleSelectOption = (option: string) => {
    // Locked permanently once an option has been selected for this question
    if (chosenOptionMap[current.id]) return;

    setChosenOptionMap((prev) => ({ ...prev, [current.id]: option }));

    if (option === current.correctOption) {
      if (current.requiresDateInput) {
        // Selected "D. NOT": locks choice & opens date input box
        return;
      }
      setFeedbackMap((prev) => ({
        ...prev,
        [current.id]: { type: 'happy', text: current.sweetReply },
      }));
      triggerBurst('happy');
      return;
    }

    // Wrong option selected -> permanently locked & crying emojis float up
    setFeedbackMap((prev) => ({
      ...prev,
      [current.id]: { type: 'sad', text: current.wrongReply },
    }));
    triggerBurst('sad');
  };

  const handleSubmitDate = (e: FormEvent) => {
    e.preventDefault();
    if (dateSubmitted || !dateInput.trim()) return;

    setDateSubmitted(true);
    if (isCorrectRelationshipDate(dateInput)) {
      setFeedbackMap((prev) => ({
        ...prev,
        [current.id]: { type: 'happy', text: current.sweetReply },
      }));
      triggerBurst('happy');
    } else {
      setFeedbackMap((prev) => ({
        ...prev,
        [current.id]: {
          type: 'sad',
          text: '😭 Oh no, wrong date! (Answer locked)',
        },
      }));
      triggerBurst('sad');
    }
  };

  const handleNextQuestion = () => {
    setQIdx((prev) => (prev + 1) % questions.length);
  };

  return (
    <CardShell
      title="Cute Couple Quiz"
      onPrev={onPrev}
      onNext={onNext}
      isMusicPlaying={isMusicPlaying}
      onToggleMusic={onToggleMusic}
      nextDisabled={!allFinished}
      nextHint={quizGuideHint}
      readyHint="All 5 quiz questions completed! Tap 'Next' below ↓"
    >
      <FloatingEmojiBurst triggerKey={emojiBurstKey} mood={emojiMood} count={15} />

      <div className="flex-1 min-h-0 flex items-center justify-center overflow-hidden">
        <div className="w-full max-w-xl rounded-3xl bg-[#FFFDFB] border border-[#C58B7B]/40 p-4 sm:p-6 shadow-[0_22px_55px_-22px_rgba(94,19,43,0.22)] relative overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-[#C58B7B]/20 pb-2.5 mb-3">
            <div className="flex items-center gap-2">
              <SilkBowIcon className="w-5 h-4" />
              <span className="text-xs font-medium text-[#8E4B5E]">
                Just for {recipientDisplay} · {qIdx + 1} of {questions.length}
              </span>
            </div>
            {allFinished ? (
              <span className="text-xs font-semibold text-[#C81E4A] inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>Completed</span>
              </span>
            ) : chosenOption ? (
              <span className="text-[11px] font-medium text-[#8E4B5E] inline-flex items-center gap-1">
                <Lock className="w-3 h-3 text-[#C58B7B]" />
                <span>Locked</span>
              </span>
            ) : (
              <Sparkles className="w-4 h-4 text-[#C58B7B]" />
            )}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.24 }}
            >
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#5E132B] leading-snug text-balance">
                {current.question}
              </h3>

              <div
                className={`mt-2.5 space-y-1.5 sm:space-y-2 rounded-2xl ${
                  !chosenOption ? 'tap-spotlight p-1.5 bg-[#FFF5F7]/70' : ''
                }`}
              >
                {current.options.map((opt) => {
                  const isChosen = chosenOption === opt;
                  const isCorrectOpt = opt === current.correctOption;
                  const isLocked = !!chosenOption;

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isLocked}
                      onClick={() => handleSelectOption(opt)}
                      className={`w-full min-h-[38px] sm:min-h-[42px] px-3.5 py-1.5 sm:py-2 rounded-xl border text-left text-xs sm:text-sm font-medium transition-all flex items-center justify-between gap-2 ${
                        isChosen && isCorrectOpt
                          ? 'bg-[#FCE7EF] border-[#C81E4A] text-[#5E132B] font-semibold shadow-sm'
                          : isChosen && !isCorrectOpt
                          ? 'bg-[#FDF0F3] border-[#D95D7A] text-[#9E2B48] font-semibold'
                          : isLocked
                          ? 'bg-[#FFFBF7]/70 border-[#C58B7B]/20 text-[#5E132B]/55 cursor-not-allowed'
                          : 'bg-[#FFFBF7] border-[#C58B7B]/30 text-[#5E132B] hover:bg-[#FFF5F7]'
                      }`}
                    >
                      <span>{opt}</span>
                      {isChosen && isCorrectOpt && (
                        <Heart className="w-4 h-4 text-[#C81E4A] fill-current shrink-0" />
                      )}
                      {isChosen && !isCorrectOpt && (
                        <span className="text-sm leading-none shrink-0" aria-hidden="true">
                          😭
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {current.requiresDateInput && chosenOption === current.correctOption && (
                <motion.form
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  onSubmit={handleSubmitDate}
                  className={`mt-2.5 p-2.5 rounded-2xl border ${
                    dateSubmitted
                      ? 'bg-[#FFF9FB] border-[#C58B7B]/30'
                      : 'bg-[#FFF5F7] border-[#C81E4A]/35 tap-spotlight'
                  }`}
                >
                  <label
                    htmlFor="relationship-date-input"
                    className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8E4B5E] mb-1.5"
                  >
                    <CalendarHeart className="w-3.5 h-3.5 text-[#C81E4A]" />
                    <span>
                      {dateSubmitted
                        ? 'Your submitted relationship date (locked):'
                        : 'Type the exact date our relationship started:'}
                    </span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="relationship-date-input"
                      type="text"
                      disabled={dateSubmitted}
                      value={dateInput}
                      onChange={(e) => setDateInput(e.target.value)}
                      placeholder="e.g. DD Month YYYY"
                      autoFocus={!dateSubmitted}
                      className="flex-1 min-w-0 min-h-[38px] px-3 rounded-xl bg-white border border-[#C58B7B]/45 text-xs sm:text-sm text-[#5E132B] placeholder:text-[#8E4B5E]/50 focus:outline-none focus:border-[#C81E4A] disabled:bg-[#FFFBF7] disabled:text-[#5E132B]/75"
                    />
                    {!dateSubmitted && (
                      <button
                        type="submit"
                        disabled={!dateInput.trim()}
                        className="min-h-[38px] px-3.5 rounded-xl bg-[#C81E4A] hover:bg-[#A11539] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors"
                      >
                        <span>Submit Date</span>
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </motion.form>
              )}

              {feedback && (
                <motion.div
                  key={`${current.id}-${feedback.type}-${feedback.text}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 pt-2.5 border-t border-[#C58B7B]/20 flex flex-col sm:flex-row items-center justify-between gap-2.5"
                >
                  <p
                    className={`font-display italic text-sm sm:text-base text-center sm:text-left ${
                      feedback.type === 'happy' ? 'text-[#C81E4A]' : 'text-[#9E2B48]'
                    }`}
                  >
                    {feedback.text}
                  </p>
                  {isCurrentFinished && !allFinished && (
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="tap-spotlight min-h-[38px] px-4 rounded-xl bg-[#C81E4A] hover:bg-[#A11539] text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                    >
                      <span>Next Question</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </CardShell>
  );
}
