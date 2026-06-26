import { create } from 'zustand';
import { Question } from '@/types';
import seedQuestions from '../../data/questions/clf-c02.json';

interface QuestionState {
  questions: Question[];
  isInitialized: boolean;
  initializeQuestions: () => void;
  addQuestion: (question: Omit<Question, 'id'>) => void;
  updateQuestion: (question: Question) => void;
  deleteQuestion: (id: string) => void;
  importQuestions: (questionsList: Question[]) => { success: boolean; error?: string };
  resetToSeed: () => void;
}

export const useQuestionStore = create<QuestionState>((set, get) => ({
  questions: [],
  isInitialized: false,

  initializeQuestions: () => {
    if (typeof window === 'undefined') return;
    const stored = localStorage.getItem('cloudace_questions');
    if (stored) {
      set({ questions: JSON.parse(stored), isInitialized: true });
    } else {
      // Seed questions
      localStorage.setItem('cloudace_questions', JSON.stringify(seedQuestions));
      set({ questions: seedQuestions as Question[], isInitialized: true });
    }
  },

  addQuestion: (newQuestionData) => {
    const { questions } = get();
    // Generate a unique ID
    const newId = `clf-q-custom-${Date.now()}`;
    const newQuestion: Question = {
      ...newQuestionData,
      id: newId,
    };
    const updated = [...questions, newQuestion];
    localStorage.setItem('cloudace_questions', JSON.stringify(updated));
    set({ questions: updated });
  },

  updateQuestion: (updatedQuestion) => {
    const { questions } = get();
    const updated = questions.map((q) => (q.id === updatedQuestion.id ? updatedQuestion : q));
    localStorage.setItem('cloudace_questions', JSON.stringify(updated));
    set({ questions: updated });
  },

  deleteQuestion: (id) => {
    const { questions } = get();
    const updated = questions.filter((q) => q.id !== id);
    localStorage.setItem('cloudace_questions', JSON.stringify(updated));
    set({ questions: updated });
  },

  importQuestions: (questionsList) => {
    // Basic structural validation
    if (!Array.isArray(questionsList)) {
      return { success: false, error: 'Import data must be a JSON array.' };
    }

    const isValid = questionsList.every((q) => {
      return (
        typeof q.text === 'string' &&
        q.options &&
        typeof q.options.A === 'string' &&
        typeof q.options.B === 'string' &&
        typeof q.options.C === 'string' &&
        typeof q.options.D === 'string' &&
        typeof q.correctAnswer === 'string' &&
        typeof q.explanation === 'string' &&
        typeof q.domain === 'string' &&
        typeof q.topic === 'string'
      );
    });

    if (!isValid) {
      return { success: false, error: 'JSON does not match Question interface structure.' };
    }

    // Assign IDs if missing
    const sanitizedList = questionsList.map((q, idx) => ({
      ...q,
      id: q.id || `clf-q-imported-${Date.now()}-${idx}`,
      references: q.references || [],
    }));

    // Merge or replace? Let's merge and prevent duplicate IDs, overwriting matching IDs
    const { questions } = get();
    const questionsMap = new Map<string, Question>();
    questions.forEach((q) => questionsMap.set(q.id, q));
    sanitizedList.forEach((q) => questionsMap.set(q.id, q));

    const updated = Array.from(questionsMap.values());
    localStorage.setItem('cloudace_questions', JSON.stringify(updated));
    set({ questions: updated });

    return { success: true };
  },

  resetToSeed: () => {
    localStorage.setItem('cloudace_questions', JSON.stringify(seedQuestions));
    set({ questions: seedQuestions as Question[] });
  },
}));
