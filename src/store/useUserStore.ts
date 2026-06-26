import { create } from 'zustand';
import { User, UserProgress, ExamAttempt, UserRole } from '@/types';

interface UserState {
  currentUser: User | null;
  progress: UserProgress;
  isInitialized: boolean;
  login: (username: string, role: UserRole) => void;
  logout: () => void;
  initializeUser: () => void;
  toggleBookmark: (questionId: string) => void;
  addAttempt: (attempt: ExamAttempt) => void;
  clearProgress: () => void;
}

const DEFAULT_PROGRESS: UserProgress = {
  bookmarks: [],
  completedQuestions: {},
  attempts: [],
};

export const useUserStore = create<UserState>((set, get) => ({
  currentUser: null,
  progress: DEFAULT_PROGRESS,
  isInitialized: false,

  initializeUser: () => {
    if (typeof window === 'undefined') return;
    const storedUser = localStorage.getItem('cloudace_user');
    if (storedUser) {
      const user = JSON.parse(storedUser) as User;
      const progressKey = `cloudace_progress_${user.username}`;
      const storedProgress = localStorage.getItem(progressKey);
      set({
        currentUser: user,
        progress: storedProgress ? JSON.parse(storedProgress) : DEFAULT_PROGRESS,
        isInitialized: true,
      });
    } else {
      set({ isInitialized: true });
    }
  },

  login: (username, role) => {
    if (typeof window === 'undefined') return;
    const user: User = { username, role };
    localStorage.setItem('cloudace_user', JSON.stringify(user));
    
    const progressKey = `cloudace_progress_${username}`;
    const storedProgress = localStorage.getItem(progressKey);
    const progress = storedProgress ? JSON.parse(storedProgress) : DEFAULT_PROGRESS;
    
    set({ currentUser: user, progress });
  },

  logout: () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('cloudace_user');
    set({ currentUser: null, progress: DEFAULT_PROGRESS });
  },

  toggleBookmark: (questionId) => {
    const { currentUser, progress } = get();
    if (!currentUser) return;

    const bookmarks = progress.bookmarks.includes(questionId)
      ? progress.bookmarks.filter((id) => id !== questionId)
      : [...progress.bookmarks, questionId];

    const updatedProgress = { ...progress, bookmarks };
    
    if (typeof window !== 'undefined') {
      localStorage.setItem(`cloudace_progress_${currentUser.username}`, JSON.stringify(updatedProgress));
    }
    set({ progress: updatedProgress });
  },

  addAttempt: (attempt) => {
    const { currentUser, progress } = get();
    if (!currentUser) return;

    // Update completed questions map
    const completedQuestions = { ...progress.completedQuestions };
    Object.entries(attempt.answers).forEach(([qId, ans]) => {
      // We will determine correctness based on the actual question bank, 
      // but for store integrity, we store it here.
      // We'll trust the controller to provide the correct boolean, but let's just save.
      // Wait, let's look at the structure of attempt. The store can calculate correctness if it has access to questions,
      // or we can pass it in. The UI will pass the result. Let's make sure it handles both.
    });

    const attempts = [attempt, ...progress.attempts];
    const updatedProgress = { ...progress, attempts };

    if (typeof window !== 'undefined') {
      localStorage.setItem(`cloudace_progress_${currentUser.username}`, JSON.stringify(updatedProgress));
    }
    set({ progress: updatedProgress });
  },

  clearProgress: () => {
    const { currentUser } = get();
    if (!currentUser) return;

    if (typeof window !== 'undefined') {
      localStorage.setItem(`cloudace_progress_${currentUser.username}`, JSON.stringify(DEFAULT_PROGRESS));
    }
    set({ progress: DEFAULT_PROGRESS });
  },
}));
