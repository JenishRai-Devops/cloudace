'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/store/useUserStore';
import { useQuestionStore } from '@/store/useQuestionStore';
import { usePracticeStore } from '@/store/usePracticeStore';
import ActiveSession from '@/components/ActiveSession';
import { BookOpen, HelpCircle, Compass, Play, Award, CheckCircle2 } from 'lucide-react';
import { DOMAINS, DOMAIN_WEIGHTS } from '@/lib/analytics';

export default function PracticePage() {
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
          <span className="text-sm font-medium text-muted">Loading Practice Center...</span>
        </div>
      </div>
    );
  }

  // If a practice session is active, render the ActiveSession component
  if (sessionType !== null) {
    return <ActiveSession onExit={endSession} />;
  }

  // Helper to count questions in a domain
  const getQuestionCount = (domain: string) => {
    return questions.filter((q) => q.domain === domain).length;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 flex-1 w-full">
      
      {/* Page Header */}
      <div className="space-y-2">
        <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
          Practice Center
        </h2>
        <p className="text-muted text-sm sm:text-base max-w-3xl">
          Choose from focused domain quizzes to strengthen specific AWS topics, or attempt a multi-domain Mini Practice Test.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Domain Quizzes (Left / 2-Columns) */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-lg font-bold text-foreground flex items-center gap-2 border-b border-border pb-3">
            <BookOpen className="h-5 w-5 text-indigo-500" />
            Topic-Wise Domain Quizzes
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DOMAINS.map((domain) => {
              const count = getQuestionCount(domain);
              const weight = DOMAIN_WEIGHTS[domain as keyof typeof DOMAIN_WEIGHTS] * 100;
              
              return (
                <div 
                  key={domain}
                  className="glass p-6 rounded-2xl border border-border shadow-sm flex flex-col justify-between hover:border-indigo-500/20 transition-all group"
                >
                  <div className="space-y-2">
                    <span className="inline-block text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded">
                      Weight: {weight}%
                    </span>
                    <h4 className="font-bold text-foreground group-hover:text-indigo-500 transition-colors">
                      {domain}
                    </h4>
                    <p className="text-xs text-muted leading-relaxed">
                      Study specific AWS services and architectural guidelines matching Domain {DOMAINS.indexOf(domain) + 1} of the CLF-C02 curriculum.
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-6 mt-4 border-t border-border">
                    <span className="text-xs text-muted font-medium">
                      {count} questions available
                    </span>
                    <button
                      onClick={() => startSession('domain', domain, questions)}
                      disabled={count === 0}
                      className="flex items-center gap-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 disabled:hover:bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition-all shadow-md shadow-indigo-500/10"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Start Quiz
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mini Practice Test (Right Column) */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-foreground flex items-center gap-2 border-b border-border pb-3">
            <Award className="h-5 w-5 text-indigo-500" />
            Randomized Mini Test
          </h3>

          <div className="glass p-6 rounded-2xl border border-border shadow-sm space-y-6 flex flex-col justify-between bg-gradient-to-br from-indigo-500/5 via-purple-500/5 to-transparent">
            <div className="space-y-3">
              <div className="h-10 w-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
                <HelpCircle className="h-6 w-6" />
              </div>
              <h4 className="font-extrabold text-foreground text-lg">
                15-Question Mini Test
              </h4>
              <p className="text-sm text-muted leading-relaxed">
                Take a rapid assessment consisting of 15 questions drawn randomly from the entire question pool. No timer, letting you review explanations at your own pace.
              </p>
              
              <ul className="space-y-2 pt-2">
                <li className="flex items-center gap-2 text-xs text-muted">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Randomly balanced across domains
                </li>
                <li className="flex items-center gap-2 text-xs text-muted">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Full explanations in review mode
                </li>
                <li className="flex items-center gap-2 text-xs text-muted">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Results contribute to readiness score
                </li>
              </ul>
            </div>

            <button
              onClick={() => startSession('mini', null, questions)}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all mt-4"
            >
              <Play className="h-4 w-4 fill-current" />
              Start Mini Test
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
