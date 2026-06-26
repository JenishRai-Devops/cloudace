'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/store/useUserStore';
import { useQuestionStore } from '@/store/useQuestionStore';
import { usePracticeStore } from '@/store/usePracticeStore';
import ActiveSession from '@/components/ActiveSession';
import { Bookmark, BookmarkCheck, Play, ChevronDown, ChevronUp, BookOpen, Trash2, HelpCircle } from 'lucide-react';

export default function BookmarksPage() {
  const router = useRouter();
  const { currentUser, progress, isInitialized, toggleBookmark } = useUserStore();
  const { questions } = useQuestionStore();
  const { sessionType, startSession, endSession } = usePracticeStore();

  const [expandedIds, setExpandedIds] = useState<string[]>([]);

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
          <span className="text-sm font-medium text-muted">Retrieving Bookmarks...</span>
        </div>
      </div>
    );
  }

  // Find the question objects for each bookmarked question ID
  const bookmarkedQuestions = questions.filter((q) => progress.bookmarks.includes(q.id));

  // Toggle inline expansion of question card
  const toggleExpand = (id: string) => {
    setExpandedIds(
      expandedIds.includes(id)
        ? expandedIds.filter((x) => x !== id)
        : [...expandedIds, id]
    );
  };

  // If a practice session is active, render the ActiveSession component
  if (sessionType !== null) {
    return <ActiveSession onExit={endSession} />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 flex-1 w-full">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
            <Bookmark className="h-8 w-8 text-amber-500 fill-current" />
            Bookmarked Questions
          </h2>
          <p className="text-muted text-sm sm:text-base">
            Review and practice the questions you flagged as difficult during your study sessions.
          </p>
        </div>

        {bookmarkedQuestions.length > 0 && (
          <button
            onClick={() => startSession('mini', null, bookmarkedQuestions)}
            className="flex items-center justify-center gap-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all shrink-0 self-start sm:self-center"
          >
            <Play className="h-4 w-4 fill-current" />
            Practice Bookmarks ({bookmarkedQuestions.length})
          </button>
        )}
      </div>

      {/* Bookmarks List */}
      {bookmarkedQuestions.length === 0 ? (
        <div className="glass p-12 rounded-3xl border border-border text-center max-w-xl mx-auto space-y-4 shadow-sm">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <Bookmark className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-foreground">No bookmarks yet</h3>
          <p className="text-sm text-muted leading-relaxed">
            When practicing or taking exams, click the <strong>Bookmark</strong> button on tough questions to save them here for focused review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookmarkedQuestions.map((q, idx) => {
            const isExpanded = expandedIds.includes(q.id);
            return (
              <div 
                key={q.id}
                className="glass rounded-2xl border border-border overflow-hidden transition-all duration-200"
              >
                
                {/* Accordion Trigger Header */}
                <div 
                  onClick={() => toggleExpand(q.id)}
                  className="flex items-center justify-between p-5 cursor-pointer hover:bg-muted-bg/30 transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0 pr-4">
                    <span className="text-xs font-bold bg-muted-bg border border-border text-muted px-2.5 py-1 rounded shrink-0">
                      Bookmark #{idx + 1}
                    </span>
                    <span className="inline-block text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded shrink-0">
                      {q.domain}
                    </span>
                    <h4 className="font-bold text-sm text-foreground truncate min-w-0 leading-normal">
                      {q.text}
                    </h4>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark(q.id);
                      }}
                      className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                      title="Remove Bookmark"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    {isExpanded ? <ChevronUp className="h-5 w-5 text-muted" /> : <ChevronDown className="h-5 w-5 text-muted" />}
                  </div>
                </div>

                {/* Accordion Content */}
                {isExpanded && (
                  <div className="border-t border-border p-6 bg-muted-bg/10 space-y-5 animate-slideDown">
                    
                    {/* Question text */}
                    <div className="space-y-1">
                      <span className="text-[10px] text-muted font-bold uppercase tracking-wider block">Question Text:</span>
                      <p className="text-sm font-bold text-foreground leading-relaxed">{q.text}</p>
                    </div>

                    {/* Options list */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
                      {Object.entries(q.options).map(([key, val]) => {
                        const isCorrect = q.correctAnswer === key;
                        return (
                          <div 
                            key={key} 
                            className={`flex items-start gap-3 p-3 rounded-xl border text-sm ${
                              isCorrect 
                                ? 'bg-emerald-500/10 border-emerald-500/30 font-semibold text-emerald-700 dark:text-emerald-400' 
                                : 'bg-background border-border text-muted'
                            }`}
                          >
                            <span className={`w-5.5 h-5.5 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 ${
                              isCorrect ? 'bg-emerald-500 text-white' : 'bg-muted-bg text-muted border border-border'
                            }`}>
                              {key}
                            </span>
                            <span className="leading-relaxed pt-0.5">{val}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Explanation */}
                    <div className="rounded-xl bg-indigo-500/5 dark:bg-indigo-950/10 border border-indigo-500/10 p-5 space-y-3 mt-4">
                      <h5 className="font-bold text-sm text-indigo-500 flex items-center gap-1.5">
                        <BookOpen className="h-4 w-4" />
                        Detailed Explanation
                      </h5>
                      <p className="text-xs text-muted leading-relaxed">
                        {q.explanation}
                      </p>
                    </div>

                    {/* References */}
                    {q.references && q.references.length > 0 && (
                      <div className="space-y-1.5 pt-2">
                        <span className="text-[10px] text-muted font-bold uppercase tracking-wider block">References:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {q.references.map((ref, i) => (
                            <span key={i} className="text-[10px] bg-muted px-2 py-0.5 rounded border border-border text-muted font-semibold">
                              {ref}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
