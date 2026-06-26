'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { usePracticeStore } from '@/store/usePracticeStore';
import { useUserStore } from '@/store/useUserStore';
import { Question, ExamAttempt } from '@/types';
import { 
  Clock, 
  Flag, 
  Bookmark, 
  BookmarkCheck, 
  Check, 
  X, 
  ArrowLeft, 
  ArrowRight, 
  ChevronRight, 
  Award,
  BookOpen,
  RefreshCw,
  LogOut
} from 'lucide-react';

interface ActiveSessionProps {
  onExit: () => void;
}

export default function ActiveSession({ onExit }: ActiveSessionProps) {
  const router = useRouter();
  const { currentUser, progress, toggleBookmark, addAttempt } = useUserStore();
  const {
    sessionType,
    domainName,
    questions,
    currentIdx,
    answers,
    flaggedQuestions,
    timeRemaining,
    isTimerActive,
    isSubmitted,
    selectOption,
    toggleFlag,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    tickTimer,
    submitExam,
    endSession,
  } = usePracticeStore();

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [recorded, setRecorded] = useState(false);

  // Timer Effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerActive && !isSubmitted) {
      interval = setInterval(() => {
        tickTimer();
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerActive, isSubmitted, tickTimer]);

  // Handle auto-submit on timer end or manual submit
  useEffect(() => {
    if (isSubmitted && !recorded && questions.length > 0) {
      // Calculate final score
      let correctCount = 0;
      questions.forEach((q) => {
        if (answers[q.id] === q.correctAnswer) {
          correctCount += 1;
        }
      });
      const score = Math.round((correctCount / questions.length) * 100);

      // Record attempt
      const attempt: ExamAttempt = {
        id: `attempt-${Date.now()}`,
        date: new Date().toLocaleDateString(),
        type: sessionType!,
        domainName: domainName || undefined,
        score,
        totalQuestions: questions.length,
        correctCount,
        timeSpent: sessionType === 'full' ? (90 * 60 - timeRemaining) : 0, // Simplified time spent
        answers,
      };

      addAttempt(attempt);
      setRecorded(true);
    }
  }, [isSubmitted, recorded, questions, answers, sessionType, domainName, timeRemaining, addAttempt]);

  if (questions.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-12 text-center">
        <AlertTriangle className="h-12 w-12 text-amber-500 mb-4" />
        <h3 className="text-lg font-bold text-foreground">No questions found</h3>
        <p className="text-sm text-muted mb-6">There was a problem starting this session.</p>
        <button onClick={onExit} className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white">
          Return
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];
  const isBookmarked = progress.bookmarks.includes(currentQuestion.id);
  const isFlagged = flaggedQuestions.includes(currentQuestion.id);
  const selectedAnswer = answers[currentQuestion.id];

  // Formatting helper for time
  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Stats calculation
  const totalCount = questions.length;
  const answeredCount = Object.keys(answers).length;
  const correctAnswersCount = questions.filter((q) => answers[q.id] === q.correctAnswer).length;
  const finalPercentage = Math.round((correctAnswersCount / totalCount) * 100);
  const passed = finalPercentage >= 70;

  // Active quiz screen
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex-1 flex flex-col lg:flex-row gap-8 w-full">
      
      {/* Question panel (Left or Main Column) */}
      <div className="flex-1 flex flex-col space-y-6">
        
        {/* Session Header Card */}
        <div className="glass p-5 rounded-2xl border border-border flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">
              {sessionType === 'full' 
                ? 'Full Mock Exam Simulator' 
                : sessionType === 'mini' 
                  ? 'Mini Practice Test' 
                  : `Domain Quiz`}
            </span>
            <h3 className="text-base font-bold text-foreground line-clamp-1">
              {sessionType === 'domain' ? domainName : 'CLF-C02 Exam Preparation'}
            </h3>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Timer */}
            {sessionType === 'full' && (
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono text-sm font-bold ${
                timeRemaining < 10 * 60 
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-500 animate-pulse'
                  : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-500'
              }`}>
                <Clock className="h-4 w-4" />
                {formatTime(timeRemaining)}
              </div>
            )}

            {/* Exit/Submit Button */}
            {!isSubmitted ? (
              <button
                onClick={() => setShowSubmitModal(true)}
                className="rounded-lg bg-indigo-500 hover:bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/20"
              >
                Submit Exam
              </button>
            ) : (
              <button
                onClick={onExit}
                className="flex items-center gap-1.5 rounded-lg border border-border hover:bg-muted-bg px-4 py-2 text-xs font-semibold text-foreground"
              >
                <LogOut className="h-3.5 w-3.5" />
                Exit Review
              </button>
            )}
          </div>
        </div>

        {/* Post-submission result display */}
        {isSubmitted && !recorded && (
          <div className="glass p-8 rounded-2xl border border-border text-center space-y-4 shadow-md">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-500">
              <Award className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-black text-foreground">Scoring attempt...</h2>
          </div>
        )}

        {isSubmitted && (
          <div className={`p-6 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-6 shadow-md ${
            passed 
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400' 
              : 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400'
          }`}>
            <div className="space-y-1 text-center md:text-left">
              <h3 className="text-xl font-bold flex items-center justify-center md:justify-start gap-2">
                {passed ? 'Passed!' : 'Practice Recommended'}
              </h3>
              <p className="text-sm text-muted">
                {passed 
                  ? `Congratulations! You scored ${finalPercentage}%, which is above the 70% passing threshold.` 
                  : `You scored ${finalPercentage}%. AWS CLF-C02 passing score requires roughly 70%. Keep studying!`}
              </p>
            </div>
            <div className="text-center shrink-0">
              <span className="text-5xl font-black block tracking-tight text-foreground">{finalPercentage}%</span>
              <span className="text-xs text-muted uppercase tracking-wider font-semibold">
                {correctAnswersCount} / {totalCount} Correct
              </span>
            </div>
          </div>
        )}

        {/* Question content card */}
        <div className="glass p-6 sm:p-8 rounded-2xl border border-border shadow-sm space-y-6 flex-1">
          
          {/* Question Metadata Header */}
          <div className="flex items-center justify-between border-b border-border pb-4">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">
              Question {currentIdx + 1} of {totalCount}
            </span>
            <div className="flex items-center gap-3">
              {/* Flag button */}
              {!isSubmitted && (
                <button
                  onClick={() => toggleFlag(currentQuestion.id)}
                  className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-all ${
                    isFlagged
                      ? 'bg-purple-500/10 border-purple-500/30 text-purple-600 dark:text-purple-400 font-bold'
                      : 'border-border text-muted hover:bg-muted-bg'
                  }`}
                >
                  <Flag className={`h-3.5 w-3.5 ${isFlagged ? 'fill-current' : ''}`} />
                  {isFlagged ? 'Flagged' : 'Flag'}
                </button>
              )}

              {/* Bookmark button */}
              <button
                onClick={() => toggleBookmark(currentQuestion.id)}
                className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-all ${
                  isBookmarked
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400 font-bold'
                    : 'border-border text-muted hover:bg-muted-bg'
                }`}
              >
                {isBookmarked ? (
                  <>
                    <BookmarkCheck className="h-3.5 w-3.5 fill-current text-amber-500" />
                    Bookmarked
                  </>
                ) : (
                  <>
                    <Bookmark className="h-3.5 w-3.5 text-muted" />
                    Bookmark
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Question Text */}
          <div className="space-y-4">
            <span className="inline-block text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-2.5 py-1 rounded">
              {currentQuestion.domain}
            </span>
            <h4 className="text-lg font-bold text-foreground leading-relaxed">
              {currentQuestion.text}
            </h4>
          </div>

          {/* Multiple-Choice Options */}
          <div className="grid grid-cols-1 gap-3.5 pt-2">
            {Object.entries(currentQuestion.options).map(([key, value]) => {
              const isSelected = selectedAnswer === key;
              const isCorrectAnswer = currentQuestion.correctAnswer === key;
              
              // Colors based on state (normal vs review mode)
              let optionClass = 'border-border bg-background/50 hover:bg-muted-bg hover:border-indigo-500/30';
              let badgeClass = 'bg-muted-bg text-muted border-border';

              if (!isSubmitted) {
                if (isSelected) {
                  optionClass = 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500';
                  badgeClass = 'bg-indigo-500 text-white border-indigo-500';
                }
              } else {
                // Review Mode styling
                if (isCorrectAnswer) {
                  optionClass = 'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500';
                  badgeClass = 'bg-emerald-500 text-white border-emerald-500';
                } else if (isSelected) {
                  optionClass = 'border-rose-500 bg-rose-500/10 ring-1 ring-rose-500';
                  badgeClass = 'bg-rose-500 text-white border-rose-500';
                } else {
                  optionClass = 'border-border bg-background/20 opacity-60';
                }
              }

              return (
                <button
                  key={key}
                  onClick={() => selectOption(currentQuestion.id, key)}
                  disabled={isSubmitted}
                  className={`w-full flex items-start gap-4 p-4 rounded-xl border text-left transition-all ${optionClass}`}
                >
                  <span className={`w-6 h-6 rounded-lg border font-bold text-xs flex items-center justify-center shrink-0 ${badgeClass}`}>
                    {key}
                  </span>
                  <span className="text-sm font-medium text-foreground leading-relaxed pt-0.5">{value}</span>
                  {isSubmitted && isCorrectAnswer && (
                    <Check className="h-5 w-5 text-emerald-500 ml-auto shrink-0 mt-0.5" />
                  )}
                  {isSubmitted && isSelected && !isCorrectAnswer && (
                    <X className="h-5 w-5 text-rose-500 ml-auto shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Review Mode Explanations and References */}
          {isSubmitted && (
            <div className="mt-8 border-t border-border pt-6 space-y-4 animate-fadeIn">
              <div className="rounded-xl bg-indigo-500/5 dark:bg-indigo-950/10 border border-indigo-500/10 p-5 space-y-3">
                <h5 className="font-bold text-sm text-indigo-500 flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4" />
                  Detailed Explanation
                </h5>
                <p className="text-sm text-muted leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>

              {currentQuestion.references && currentQuestion.references.length > 0 && (
                <div className="px-5 space-y-2">
                  <h5 className="font-bold text-xs uppercase tracking-wider text-muted">Official References</h5>
                  <div className="flex flex-wrap gap-2">
                    {currentQuestion.references.map((ref, idx) => (
                      <span 
                        key={idx} 
                        className="text-xs bg-muted-bg text-muted px-2.5 py-1 rounded-lg border border-border"
                      >
                        {ref}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quick Nav arrows */}
          <div className="flex items-center justify-between border-t border-border pt-5">
            <button
              onClick={prevQuestion}
              disabled={currentIdx === 0}
              className="flex items-center gap-1.5 rounded-lg border border-border hover:bg-muted-bg px-4 py-2 text-sm font-semibold text-foreground disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              Prev
            </button>
            <button
              onClick={nextQuestion}
              disabled={currentIdx === totalCount - 1}
              className="flex items-center gap-1.5 rounded-lg border border-border hover:bg-muted-bg px-4 py-2 text-sm font-semibold text-foreground disabled:opacity-40"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

        </div>

      </div>

      {/* Sidebar Question Grid (Right Column) */}
      <div className="w-full lg:w-80 shrink-0 space-y-6">
        
        {/* Overview Stats card */}
        <div className="glass p-5 rounded-2xl border border-border shadow-sm space-y-4">
          <h4 className="font-bold text-sm text-foreground">Exam Checklist</h4>
          
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="bg-muted-bg/50 p-3 rounded-xl border border-border">
              <span className="text-xl font-bold text-foreground block">{answeredCount}</span>
              <span className="text-[10px] text-muted uppercase font-semibold">Answered</span>
            </div>
            <div className="bg-muted-bg/50 p-3 rounded-xl border border-border">
              <span className="text-xl font-bold text-foreground block">{totalCount - answeredCount}</span>
              <span className="text-[10px] text-muted uppercase font-semibold">Remaining</span>
            </div>
          </div>

          <div className="h-2 w-full bg-muted-bg rounded-full overflow-hidden">
            <div 
              className="h-full bg-indigo-500 rounded-full transition-all duration-300"
              style={{ width: `${(answeredCount / totalCount) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Question Navigator Grid */}
        <div className="glass p-5 rounded-2xl border border-border shadow-sm space-y-4">
          <h4 className="font-bold text-sm text-foreground">Question Grid</h4>
          
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const isCurrent = currentIdx === idx;
              const isAnswered = answers[q.id] !== undefined;
              const isQFlagged = flaggedQuestions.includes(q.id);
              
              let gridClass = 'border-border text-muted hover:bg-muted-bg';
              
              if (!isSubmitted) {
                if (isCurrent) {
                  gridClass = 'border-indigo-500 bg-indigo-500 text-white font-bold ring-2 ring-indigo-500/20';
                } else if (isQFlagged) {
                  gridClass = 'border-purple-500 bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold';
                } else if (isAnswered) {
                  gridClass = 'border-indigo-500/30 bg-indigo-500/5 text-indigo-600 dark:text-indigo-400';
                }
              } else {
                // Review styling
                const isCorrect = answers[q.id] === q.correctAnswer;
                if (isCurrent) {
                  gridClass = isCorrect
                    ? 'border-emerald-600 bg-emerald-500 text-white font-bold ring-2 ring-emerald-500/20'
                    : 'border-rose-600 bg-rose-500 text-white font-bold ring-2 ring-rose-500/20';
                } else {
                  gridClass = isCorrect
                    ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : 'border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-400';
                }
              }

              return (
                <button
                  key={q.id}
                  onClick={() => goToQuestion(idx)}
                  className={`h-9 rounded-lg border text-xs font-semibold flex items-center justify-center transition-all ${gridClass}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="text-[10px] text-muted flex flex-wrap gap-x-3 gap-y-1.5 pt-2 border-t border-border">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-indigo-500/10 border border-indigo-500/30"></span>
              Answered
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-purple-500/10 border border-purple-500/30"></span>
              Flagged
            </span>
            {isSubmitted && (
              <>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-emerald-500/10 border border-emerald-500/30"></span>
                  Correct
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-rose-500/10 border border-rose-500/30"></span>
                  Incorrect
                </span>
              </>
            )}
          </div>
        </div>

      </div>

      {/* Confirmation Submit Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass max-w-md w-full rounded-2xl border border-border p-6 space-y-4 shadow-2xl animate-scaleUp bg-background">
            <h3 className="text-lg font-bold text-foreground">Submit Exam?</h3>
            <p className="text-sm text-muted leading-relaxed">
              You have answered {answeredCount} out of {totalCount} questions. Once submitted, you cannot modify your answers and you will enter review mode to inspect explanations.
            </p>
            {totalCount - answeredCount > 0 && (
              <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 p-3 text-xs flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>You are leaving {totalCount - answeredCount} questions unanswered.</span>
              </div>
            )}
            <div className="flex gap-3 justify-end pt-2">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="rounded-lg border border-border px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted-bg"
              >
                Go Back
              </button>
              <button
                onClick={() => {
                  setShowSubmitModal(false);
                  submitExam();
                }}
                className="rounded-lg bg-indigo-500 hover:bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/20"
              >
                Yes, Submit
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// Quick helper icon import missing
function AlertTriangle(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}
