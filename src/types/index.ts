export interface Question {
  id: string;
  text: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
    [key: string]: string;
  };
  correctAnswer: string;
  explanation: string;
  domain: string;
  topic: string;
  references: string[];
}

export type UserRole = 'guest' | 'learner' | 'admin';

export interface User {
  username: string;
  role: UserRole;
}

export interface ExamAttempt {
  id: string;
  date: string;
  type: 'domain' | 'mini' | 'full';
  domainName?: string;
  score: number; // percentage (0-100)
  totalQuestions: number;
  correctCount: number;
  timeSpent: number; // in seconds
  answers: { [questionId: string]: string }; // maps questionId to selectedOption
}

export interface UserProgress {
  bookmarks: string[]; // array of questionIds
  completedQuestions: { [questionId: string]: { selected: string; isCorrect: boolean } };
  attempts: ExamAttempt[];
}

export interface DomainAnalytics {
  name: string;
  totalQuestions: number;
  attempted: number;
  correct: number;
  accuracy: number;
}
