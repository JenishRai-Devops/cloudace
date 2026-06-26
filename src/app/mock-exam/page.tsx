'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/store/useUserStore';
import { useQuestionStore } from '@/store/useQuestionStore';
import { usePracticeStore } from '@/store/usePracticeStore';
import ActiveSession from '@/components/ActiveSession';
import { Award, Clock, HelpCircle, AlertCircle, Play, FileText, CheckCircle2 } from 'lucide-react';

export default function MockExamPage() {
  const router = useRouter();
  const { currentUser, isInitialized } = useUserStore();
  const { questions } = useQuestionStore();
  const { sessionType, startSession, endSession } = usePracticeStore();

  useEffect(() => {
    if (isInitialized && !currentUser) {
      router.push('/');
    }
  }, [currentUser, isInitialized, router]);

  if (!isInitialized || !currentUser) {
    return (
      <div className="flex flex-1 items-center justify-center p-12">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          <span className="text-sm font-medium text-muted">Loading Exam Simulator...</span>
        </div>
      </div>
    );
  }

  // If a mock exam is running, render the ActiveSession component
  if (sessionType !== null) {
    return <ActiveSession onExit={endSession} />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 flex-1 w-full flex items-center justify-center">
      
      <div className="max-w-2xl w-full glass rounded-3xl border border-border p-6 sm:p-10 shadow-lg space-y-8 relative overflow-hidden">
        
        {/* Background glow effects */}
        <div className="absolute right-0 top-0 -mr-20 -mt-20 h-60 w-60 rounded-full bg-indigo-500/10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-60 w-60 rounded-full bg-purple-500/10 blur-3xl"></div>

        {/* Header Branding */}
        <div className="text-center space-y-3 relative z-10">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
            <Award className="h-6 w-6" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
            Full Mock Exam Simulator
          </h2>
          <p className="text-muted text-sm sm:text-base max-w-lg mx-auto">
            Simulate the actual AWS Certified Cloud Practitioner (CLF-C02) test environment under realistic constraints.
          </p>
        </div>

        {/* Exam Parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 relative z-10">
          <div className="bg-muted-bg/50 p-4 rounded-2xl border border-border text-center space-y-1">
            <Clock className="h-5 w-5 text-indigo-500 mx-auto" />
            <span className="text-xs text-muted block font-semibold uppercase tracking-wider">Duration</span>
            <span className="font-bold text-foreground text-sm">90 Minutes</span>
          </div>
          <div className="bg-muted-bg/50 p-4 rounded-2xl border border-border text-center space-y-1">
            <FileText className="h-5 w-5 text-indigo-500 mx-auto" />
            <span className="text-xs text-muted block font-semibold uppercase tracking-wider">Questions</span>
            <span className="font-bold text-foreground text-sm">{questions.length >= 65 ? '65 Questions' : `${questions.length} Questions*`}</span>
          </div>
          <div className="bg-muted-bg/50 p-4 rounded-2xl border border-border text-center space-y-1">
            <HelpCircle className="h-5 w-5 text-indigo-500 mx-auto" />
            <span className="text-xs text-muted block font-semibold uppercase tracking-wider">Passing Score</span>
            <span className="font-bold text-foreground text-sm">70% (700 / 1000)</span>
          </div>
        </div>

        {/* Note if fewer than 65 questions */}
        {questions.length < 65 && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 p-4 text-xs flex gap-2 relative z-10">
            <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              * The local database currently holds {questions.length} questions. The simulator will draw all available questions for this run. To test with exactly 65 questions, use the Admin panel to seed or import more items.
            </p>
          </div>
        )}

        {/* Exam Rules/Best Practices */}
        <div className="space-y-4 relative z-10 border-t border-border pt-6">
          <h4 className="font-bold text-sm text-foreground">Exam Rules & Guidelines:</h4>
          <ul className="space-y-2.5">
            <li className="flex items-start gap-2.5 text-xs text-muted">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
              <span>You can flag questions for review and navigate freely using the question grid.</span>
            </li>
            <li className="flex items-start gap-2.5 text-xs text-muted">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
              <span>The timer runs continuously and will auto-submit your exam upon expiration.</span>
            </li>
            <li className="flex items-start gap-2.5 text-xs text-muted">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
              <span>Leaving or reloading the page will terminate the session and lose progress.</span>
            </li>
            <li className="flex items-start gap-2.5 text-xs text-muted">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
              <span>Upon submission, your score will be logged and you can review detailed explanations.</span>
            </li>
          </ul>
        </div>

        {/* Start Button */}
        <div className="relative z-10 pt-4">
          <button
            onClick={() => startSession('full', null, questions)}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all"
          >
            <Play className="h-4 w-4 fill-current" />
            Start Mock Exam
          </button>
        </div>

      </div>

    </div>
  );
}
