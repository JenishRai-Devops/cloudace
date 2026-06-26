import { create } from 'zustand';
import { Question } from '@/types';

interface PracticeState {
  sessionType: 'domain' | 'mini' | 'full' | null;
  domainName: string | null;
  questions: Question[];
  currentIdx: number;
  answers: { [questionId: string]: string };
  flaggedQuestions: string[];
  timeRemaining: number; // in seconds
  isTimerActive: boolean;
  isSubmitted: boolean;

  startSession: (
    type: 'domain' | 'mini' | 'full',
    domainName: string | null,
    allQuestions: Question[]
  ) => void;
  selectOption: (questionId: string, option: string) => void;
  toggleFlag: (questionId: string) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  goToQuestion: (idx: number) => void;
  tickTimer: () => void;
  submitExam: () => void;
  endSession: () => void;
}

// Utility to shuffle array
const shuffle = <T,>(array: T[]): T[] => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

export const usePracticeStore = create<PracticeState>((set, get) => ({
  sessionType: null,
  domainName: null,
  questions: [],
  currentIdx: 0,
  answers: {},
  flaggedQuestions: [],
  timeRemaining: 0,
  isTimerActive: false,
  isSubmitted: false,

  startSession: (type, domainName, allQuestions) => {
    let selectedQuestions: Question[] = [];

    if (type === 'domain') {
      const filtered = allQuestions.filter((q) => q.domain === domainName);
      // Select up to 15 questions from this domain
      selectedQuestions = shuffle(filtered).slice(0, 15);
    } else if (type === 'mini') {
      // Select 15 random questions from all domains
      selectedQuestions = shuffle(allQuestions).slice(0, 15);
    } else if (type === 'full') {
      // A full mock exam consists of 65 questions
      // Let's try to distribute them across domains based on CLF-C02 weights if possible,
      // or simply draw 65 random questions. If there are fewer than 65 questions in the database,
      // draw all of them.
      if (allQuestions.length <= 65) {
        selectedQuestions = shuffle(allQuestions);
      } else {
        // Group by domain to distribute
        const domains = [
          'Cloud Concepts',
          'Security and Compliance',
          'Cloud Technology and Services',
          'Billing, Pricing, and Support',
        ];
        const byDomain = domains.reduce((acc, dom) => {
          acc[dom] = allQuestions.filter((q) => q.domain === dom);
          return acc;
        }, {} as { [key: string]: Question[] });

        // Weights: Domain 1: 24%, Domain 2: 30%, Domain 3: 34%, Domain 4: 12%
        // Questions roughly: D1 = 16, D2 = 20, D3 = 22, D4 = 7
        const targets: { [key: string]: number } = {
          'Cloud Concepts': 16,
          'Security and Compliance': 20,
          'Cloud Technology and Services': 22,
          'Billing, Pricing, and Support': 7,
        };

        const result: Question[] = [];
        domains.forEach((dom) => {
          const pool = shuffle(byDomain[dom] || []);
          const target = targets[dom];
          result.push(...pool.slice(0, target));
        });

        // Fill remaining if we fell short
        if (result.length < 65) {
          const usedIds = new Set(result.map((q) => q.id));
          const remainingPool = shuffle(allQuestions.filter((q) => !usedIds.has(q.id)));
          result.push(...remainingPool.slice(0, 65 - result.length));
        }

        selectedQuestions = shuffle(result).slice(0, 65);
      }
    }

    set({
      sessionType: type,
      domainName,
      questions: selectedQuestions,
      currentIdx: 0,
      answers: {},
      flaggedQuestions: [],
      timeRemaining: type === 'full' ? 90 * 60 : 0, // 90 minutes for full mock exam
      isTimerActive: type === 'full',
      isSubmitted: false,
    });
  },

  selectOption: (questionId, option) => {
    const { answers, isSubmitted } = get();
    if (isSubmitted) return; // Prevent edits after submission

    set({
      answers: {
        ...answers,
        [questionId]: option,
      },
    });
  },

  toggleFlag: (questionId) => {
    const { flaggedQuestions, isSubmitted } = get();
    if (isSubmitted) return;

    set({
      flaggedQuestions: flaggedQuestions.includes(questionId)
        ? flaggedQuestions.filter((id) => id !== questionId)
        : [...flaggedQuestions, questionId],
    });
  },

  nextQuestion: () => {
    const { currentIdx, questions } = get();
    if (currentIdx < questions.length - 1) {
      set({ currentIdx: currentIdx + 1 });
    }
  },

  prevQuestion: () => {
    const { currentIdx } = get();
    if (currentIdx > 0) {
      set({ currentIdx: currentIdx - 1 });
    }
  },

  goToQuestion: (idx) => {
    const { questions } = get();
    if (idx >= 0 && idx < questions.length) {
      set({ currentIdx: idx });
    }
  },

  tickTimer: () => {
    const { timeRemaining, isTimerActive, isSubmitted } = get();
    if (!isTimerActive || isSubmitted) return;

    if (timeRemaining <= 1) {
      set({ timeRemaining: 0, isTimerActive: false });
      get().submitExam();
    } else {
      set({ timeRemaining: timeRemaining - 1 });
    }
  },

  submitExam: () => {
    set({ isSubmitted: true, isTimerActive: false });
  },

  endSession: () => {
    set({
      sessionType: null,
      domainName: null,
      questions: [],
      currentIdx: 0,
      answers: {},
      flaggedQuestions: [],
      timeRemaining: 0,
      isTimerActive: false,
      isSubmitted: false,
    });
  },
}));
