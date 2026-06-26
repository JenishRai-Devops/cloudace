'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUserStore } from '@/store/useUserStore';
import { useQuestionStore } from '@/store/useQuestionStore';
import { calculateAnalytics } from '@/lib/analytics';
import { 
  Award, 
  BookOpen, 
  Bookmark, 
  Compass, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { currentUser, progress, isInitialized } = useUserStore();
  const { questions } = useQuestionStore();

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
          <span className="text-sm font-medium text-muted">Synchronizing Workspace...</span>
        </div>
      </div>
    );
  }

  const {
    readinessScore,
    attemptsCount,
    bookmarksCount,
    domainAnalytics,
    recommendations,
  } = calculateAnalytics(progress.attempts, progress.bookmarks, questions);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 flex-1 w-full">
      
      {/* Welcome Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 p-8 text-white shadow-lg shadow-indigo-500/20">
        <div className="relative z-10 max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded">
            AWS Certified Cloud Practitioner
          </span>
          <h2 className="text-3xl font-extrabold sm:text-4xl capitalize">
            Welcome back, {currentUser.username}!
          </h2>
          <p className="text-indigo-100 text-sm sm:text-base leading-relaxed">
            Ready to accelerate your CLF-C02 preparation? Test your knowledge in our Mock Exams or work on specific domains below to optimize your readiness score.
          </p>
        </div>
        {/* Decorative background shapes */}
        <div className="absolute right-0 top-0 -mr-20 -mt-20 h-80 w-80 rounded-full bg-white/10 blur-3xl"></div>
        <div className="absolute bottom-0 left-1/3 -mb-10 h-40 w-40 rounded-full bg-indigo-400/20 blur-2xl"></div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        
        {/* Readiness Gauge */}
        <div className="glass p-6 rounded-2xl border border-border shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider block">Readiness Score</span>
            <span className="text-3xl font-bold text-foreground">
              {attemptsCount > 0 ? `${readinessScore}%` : 'N/A'}
            </span>
            <span className="text-xs text-muted block">
              {attemptsCount > 0 
                ? readinessScore >= 70 ? 'Ready to pass!' : 'Keep practicing'
                : 'Take a quiz to calculate'}
            </span>
          </div>
          <div className={`rounded-xl p-3 text-white ${
            attemptsCount > 0 
              ? readinessScore >= 70 ? 'bg-emerald-500 shadow-md shadow-emerald-500/10' : 'bg-amber-500 shadow-md shadow-amber-500/10'
              : 'bg-zinc-400 dark:bg-zinc-700'
          }`}>
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>

        {/* Total Attempts */}
        <div className="glass p-6 rounded-2xl border border-border shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider block">Total Attempts</span>
            <span className="text-3xl font-bold text-foreground">{attemptsCount}</span>
            <span className="text-xs text-muted block">Quizzes and mock exams</span>
          </div>
          <div className="rounded-xl bg-indigo-500 p-3 text-white shadow-md shadow-indigo-500/10">
            <BookOpen className="h-6 w-6" />
          </div>
        </div>

        {/* Active Bookmarks */}
        <Link 
          href="/bookmarks"
          className="glass p-6 rounded-2xl border border-border shadow-sm hover:border-indigo-500/30 transition-all flex items-center justify-between group"
        >
          <div className="space-y-1">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider block">Bookmarks</span>
            <span className="text-3xl font-bold text-foreground group-hover:text-indigo-500 transition-colors">
              {bookmarksCount}
            </span>
            <span className="text-xs text-muted block">Flagged difficult questions</span>
          </div>
          <div className="rounded-xl bg-purple-500 p-3 text-white shadow-md shadow-purple-500/10 group-hover:scale-105 transition-transform">
            <Bookmark className="h-6 w-6" />
          </div>
        </Link>

        {/* Database Stats */}
        <div className="glass p-6 rounded-2xl border border-border shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider block">Question Bank</span>
            <span className="text-3xl font-bold text-foreground">{questions.length}</span>
            <span className="text-xs text-muted block">AWS original questions</span>
          </div>
          <div className="rounded-xl bg-emerald-500 p-3 text-white shadow-md shadow-emerald-500/10">
            <Award className="h-6 w-6" />
          </div>
        </div>

      </div>

      {/* Main Dashboard Layout Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Domain Progress Columns */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-indigo-500" />
              CLF-C02 Domain Breakdown
            </h3>
            <Link 
              href="/analytics" 
              className="text-xs font-semibold text-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1"
            >
              Detailed Analytics
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {domainAnalytics.map((domain) => (
              <div 
                key={domain.name}
                className="glass p-5 rounded-xl border border-border space-y-3 flex flex-col justify-between"
              >
                <div>
                  <h4 className="font-bold text-sm text-foreground line-clamp-1">{domain.name}</h4>
                  <p className="text-[10px] text-muted font-medium uppercase tracking-wider">
                    {domain.attempted} attempted • {domain.correct} correct
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted font-medium">Accuracy</span>
                    <span className="font-bold text-foreground">{domain.accuracy}%</span>
                  </div>
                  <div className="h-2 w-full bg-muted-bg rounded-full overflow-hidden">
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
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions Card */}
          <div className="rounded-xl border border-dashed border-border p-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-muted-bg/10">
            <div className="space-y-1 text-center sm:text-left">
              <h4 className="font-bold text-foreground">Ready to simulate the exam?</h4>
              <p className="text-sm text-muted">Complete 65 random questions with a 90-minute timer.</p>
            </div>
            <Link 
              href="/mock-exam"
              className="flex items-center gap-2 rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 hover:bg-indigo-600 transition-colors shrink-0"
            >
              Simulate Mock Exam
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

        </div>

        {/* Study Recommendations Column */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Compass className="h-5 w-5 text-indigo-500" />
            Study Recommendations
          </h3>

          <div className="glass rounded-xl border border-border p-6 space-y-4">
            {recommendations.length > 0 ? (
              <ul className="space-y-3.5">
                {recommendations.map((rec, index) => (
                  <li key={index} className="flex gap-3 text-sm">
                    <div className="flex-shrink-0 mt-0.5">
                      {rec.includes('bookmarks') ? (
                        <Bookmark className="h-4 w-4 text-purple-500" />
                      ) : rec.includes('weak') || rec.includes('accuracy') ? (
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      )}
                    </div>
                    <span className="text-muted leading-relaxed">{rec}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No recommendations available. Complete a quiz to analyze topics.</p>
            )}

            <div className="border-t border-border pt-4 mt-2">
              <Link 
                href="/practice"
                className="w-full flex items-center justify-center gap-2 rounded-lg border border-border bg-background/50 hover:bg-muted-bg py-2 text-sm font-semibold text-foreground transition-all"
              >
                Go to Practice Mode
              </Link>
            </div>
          </div>

          {/* DevOps Context Tip Card */}
          <div className="glass p-5 rounded-xl border border-border bg-indigo-500/5 dark:bg-indigo-950/10 space-y-2">
            <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" />
              DevOps Portfolio Note
            </span>
            <p className="text-xs text-muted leading-relaxed">
              This dashboard calculates and aggregates performance metadata fully client-side. The underlying state structure is designed for straightforward migration to a containerized Go/Python backend with database integration during the next portfolio build phase.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
