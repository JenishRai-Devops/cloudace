'use client';

import { useEffect } from 'react';
import { useUserStore } from '@/store/useUserStore';
import { useQuestionStore } from '@/store/useQuestionStore';

export function Initializer({ children }: { children: React.ReactNode }) {
  const initializeUser = useUserStore((state) => state.initializeUser);
  const initializeQuestions = useQuestionStore((state) => state.initializeQuestions);

  useEffect(() => {
    initializeUser();
    initializeQuestions();
  }, [initializeUser, initializeQuestions]);

  return <>{children}</>;
}
