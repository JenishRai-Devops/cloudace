'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/store/useUserStore';
import { useQuestionStore } from '@/store/useQuestionStore';
import { calculateAnalytics } from '@/lib/analytics';
import { 
  BarChart2, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  RotateCcw,
  Clock,
  Compass,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export default function AnalyticsPage() {
  const router = useRouter();
  const { currentUser, progress, isInitialized, clearProgress } = useUserStore();
  const { questions } = useQuestionStore();
  
  const [showResetModal, setShowResetModal] = useState(false);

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
          <span className="text-sm font-medium text-muted">Compiling Analytics...</span>
        </div>
      </div>
    );
  }

  const {
    readinessScore,
    attemptsCount,
    domainAnalytics,
    strongTopics,
    weakTopics,
    recommendations,
  } = calculateAnalytics(progress.attempts, progress.bookmarks, questions);

  const handleReset = () => {
    clearProgress();
    setShowResetModal(false);
  };

  // Helper for formatting time spent (e.g. "12m 4s")
  const formatTimeSpent = (secs: number) => {
    if (!secs) return 'N/A';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 flex-1 w-full">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
            <BarChart2 className="h-8 w-8 text-indigo-500" />
            Performance & Analytics
          </h2>
          <p className="text-muted text-sm sm:text-base">
            Detailed performance tracking across the AWS Cloud Practitioner curriculum to identify knowledge gaps.
          </p>
        </div>

        {attemptsCount > 0 && (
          <button
            onClick={() => setShowResetModal(true)}
            className="flex items-center gap-2 border border-border hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-500/20 px-4 py-2.5 rounded-lg text-xs font-semibold text-muted transition-colors self-start sm:self-center"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Progress
          </button>
        )}
      </div>

      {attemptsCount === 0 ? (
        <div className="glass p-12 rounded-3xl border border-border text-center max-w-xl mx-auto space-y-4 shadow-sm">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
            <TrendingUp className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-foreground">No attempt data available</h3>
          <p className="text-sm text-muted leading-relaxed">
            Take focused quizzes or full mock exams in the <strong>Practice Center</strong> to generate performance graphs and study recommendations.
          </p>
        </div>
      ) : (
        <>
          {/* Top Row: Readiness gauge + Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Readiness Score Card */}
            <div className="glass p-6 sm:p-8 rounded-2xl border border-border flex flex-col items-center justify-center text-center space-y-4 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-muted">Overall Readiness</span>
              
              {/* Radial Progress */}
              <div className="relative flex items-center justify-center">
                <svg className="h-36 w-36 transform -rotate-90">
                  <circle
                    className="text-muted-bg"
                    strokeWidth="10"
                    stroke="currentColor"
                    fill="transparent"
                    r="60"
                    cx="72"
                    cy="72"
                  />
                  <circle
                    className={readinessScore >= 70 ? 'text-emerald-500' : 'text-indigo-500'}
                    strokeWidth="10"
                    strokeDasharray={2 * Math.PI * 60}
                    strokeDashoffset={2 * Math.PI * 60 * (1 - readinessScore / 100)}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r="60"
                    cx="72"
                    cy="72"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-3xl font-black text-foreground tracking-tighter">{readinessScore}%</span>
                  <span className="text-[10px] text-muted uppercase font-bold block mt-0.5">Readiness</span>
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="font-bold text-foreground text-sm">
                  {readinessScore >= 70 ? 'Ready for CLF-C02!' : 'More Preparation Needed'}
                </h4>
                <p className="text-xs text-muted max-w-xs mx-auto leading-relaxed">
                  Your readiness score is weighted against recent mock exam attempts and domain coverage. AWS recommends aiming for 70%+ consistency.
                </p>
              </div>
            </div>

            {/* Path generator / Study Recommendations */}
            <div className="lg:col-span-2 glass p-6 sm:p-8 rounded-2xl border border-border space-y-5 shadow-sm">
              <h3 className="text-base font-extrabold text-foreground flex items-center gap-2">
                <Compass className="h-5 w-5 text-indigo-500" />
                Personalized Study Path
              </h3>

              <div className="space-y-4">
                {recommendations.map((rec, idx) => (
                  <div key={idx} className="flex gap-3 text-sm">
                    <div className="mt-0.5 shrink-0">
                      <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                    </div>
                    <p className="text-muted leading-relaxed">{rec}</p>
                  </div>
                ))}
              </div>

              {/* Strength & Weakness Analysis tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-border pt-5 mt-2">
                <div className="space-y-2">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block">Strong Topics (80%+)</span>
                  <div className="flex flex-wrap gap-1.5">
                    {strongTopics.length > 0 ? (
                      strongTopics.map((topic) => (
                        <span key={topic} className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded font-semibold">
                          {topic}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-muted">Complete more quizzes to identify strengths.</span>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider block">Needs Attention (&lt;60%)</span>
                  <div className="flex flex-wrap gap-1.5">
                    {weakTopics.length > 0 ? (
                      weakTopics.map((topic) => (
                        <span key={topic} className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded font-semibold">
                          {topic}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-muted">No major weak topics identified yet.</span>
                    )}
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Domain Breakdown Section */}
          <div className="glass p-6 sm:p-8 rounded-2xl border border-border shadow-sm space-y-6">
            <h3 className="text-base font-extrabold text-foreground">Domain Mastery Report</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {domainAnalytics.map((domain) => (
                <div key={domain.name} className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-bold text-foreground">{domain.name}</span>
                    <span className="font-extrabold text-indigo-500">{domain.accuracy}%</span>
                  </div>

                  <div className="h-3 w-full bg-muted-bg rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        domain.attempted === 0
                          ? 'bg-zinc-300 dark:bg-zinc-700'
                          : domain.accuracy >= 70
                            ? 'bg-emerald-500'
                            : 'bg-amber-500'
                      }`}
                      style={{ width: `${domain.attempted > 0 ? domain.accuracy : 0}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between text-[10px] text-muted font-medium">
                    <span>{domain.attempted} questions answered</span>
                    <span>{domain.correct} correct answers</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Attempt History Table */}
          <div className="glass rounded-2xl border border-border overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-border bg-muted-bg/10 flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground">Exam Attempt History</h3>
              <span className="text-xs text-muted font-semibold uppercase">{progress.attempts.length} attempts logged</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border text-[10px] text-muted uppercase font-bold tracking-wider bg-muted-bg/5">
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5">Type</th>
                    <th className="px-6 py-3.5">Domain / Context</th>
                    <th className="px-6 py-3.5">Time Spent</th>
                    <th className="px-6 py-3.5 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {progress.attempts.map((attempt) => (
                    <tr key={attempt.id} className="hover:bg-muted-bg/20 transition-colors text-xs font-medium text-muted">
                      <td className="px-6 py-4 text-foreground font-semibold">{attempt.date}</td>
                      <td className="px-6 py-4 capitalize">{attempt.type}</td>
                      <td className="px-6 py-4 truncate max-w-[200px]">
                        {attempt.type === 'domain' ? attempt.domainName : 'All Domains'}
                      </td>
                      <td className="px-6 py-4 flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-muted/60" />
                        {attempt.timeSpent > 0 ? formatTimeSpent(attempt.timeSpent) : 'N/A'}
                      </td>
                      <td className={`px-6 py-4 text-right font-bold text-sm ${
                        attempt.score >= 70 ? 'text-emerald-500' : 'text-amber-500'
                      }`}>
                        {attempt.score}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Confirmation Reset Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass max-w-md w-full rounded-2xl border border-border p-6 space-y-4 shadow-2xl bg-background">
            <h3 className="text-lg font-bold text-foreground">Reset All Progress?</h3>
            <p className="text-sm text-muted leading-relaxed">
              This action is permanent. It will delete all your mock exam scores, completed question history, analytics metrics, and active bookmarks.
            </p>
            <div className="flex gap-3 justify-end pt-2">
              <button
                onClick={() => setShowResetModal(false)}
                className="rounded-lg border border-border px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted-bg"
              >
                Cancel
              </button>
              <button
                onClick={handleReset}
                className="rounded-lg bg-rose-500 hover:bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-rose-500/20"
              >
                Yes, Reset Everything
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
