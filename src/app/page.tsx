'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/store/useUserStore';
import { Cloud, Lock, User as UserIcon, Shield, ChevronRight, BookOpen, BarChart3, Clock } from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const { currentUser, login, isInitialized } = useUserStore();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (isInitialized && currentUser) {
      router.push('/dashboard');
    }
  }, [currentUser, isInitialized, router]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simple simulation of network delay
    setTimeout(() => {
      if (username === 'learner' && password === 'password123') {
        login('learner', 'learner');
        router.push('/dashboard');
      } else if (username === 'admin' && password === 'admin123') {
        login('admin', 'admin');
        router.push('/dashboard');
      } else {
        setError('Invalid username or password. Check the demo credentials below.');
        setLoading(false);
      }
    }, 400);
  };

  const handleGuestLogin = () => {
    login('Guest Learner', 'guest');
    router.push('/dashboard');
  };

  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          <span className="text-sm font-medium text-zinc-400">Loading CloudAce...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gradient-to-br from-zinc-50 to-zinc-150 dark:from-zinc-950 dark:to-zinc-900 transition-colors duration-300">
      
      {/* Brand & Marketing Column */}
      <div className="flex-1 flex flex-col justify-center px-6 py-12 md:px-16 lg:px-24 bg-gradient-to-br from-indigo-600/10 via-purple-600/5 to-transparent border-r border-border/20">
        <div className="max-w-xl">
          <div className="flex items-center gap-2 mb-6">
            <div className="rounded-xl bg-indigo-500 p-2.5 text-white shadow-lg shadow-indigo-500/20">
              <Cloud className="h-7 w-7" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-purple-500">
              CloudAce
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4 text-foreground leading-[1.1]">
            Ace Your AWS Cloud Practitioner Exam
          </h1>
          <p className="text-lg text-muted mb-8 leading-relaxed">
            A comprehensive, client-first prep platform designed specifically for the 
            <strong className="text-foreground dark:text-white font-semibold"> CLF-C02 </strong> 
            blueprint. Track progress, flag questions, simulate mock exams, and refine your cloud knowledge offline.
          </p>

          {/* Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
            <div className="flex gap-3">
              <div className="flex-shrink-0 mt-1 text-indigo-500">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-foreground">Topic-Wise Quizzes</h3>
                <p className="text-sm text-muted">Focused practice on the four main AWS domains.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="flex-shrink-0 mt-1 text-indigo-500">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-foreground">65-Question Mock Exam</h3>
                <p className="text-sm text-muted">Realistic, timed simulator mimicking the real AWS test environment.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="flex-shrink-0 mt-1 text-indigo-500">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-foreground">Readiness Analytics</h3>
                <p className="text-sm text-muted">Detailed strength/weakness analysis and topic suggestions.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="flex-shrink-0 mt-1 text-indigo-500">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-foreground">Admin Demo Panel</h3>
                <p className="text-sm text-muted">Directly manage question pool and export/import custom JSON databases.</p>
              </div>
            </div>
          </div>

          <div className="text-xs text-muted/60">
            * This project is tailored for AWS Certified Cloud Practitioner preparation and DevOps demonstrations.
          </div>
        </div>
      </div>

      {/* Auth Box Column */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 sm:px-12 lg:px-24">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center md:text-left">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Sign In to Your Workspace
            </h2>
            <p className="mt-2 text-sm text-muted">
              Choose a demo profile or proceed as a guest.
            </p>
          </div>

          {/* Form */}
          <div className="glass dark:bg-zinc-900/40 p-8 rounded-2xl border border-border shadow-xl">
            <form className="space-y-6" onSubmit={handleLogin}>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                  Username
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted">
                    <UserIcon className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="learner or admin"
                    className="block w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-3 text-foreground placeholder-muted/60 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted">
                    <Lock className="h-4 w-4" />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="password123 or admin123"
                    className="block w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-3 text-foreground placeholder-muted/60 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-lg bg-rose-500/10 p-3 text-xs text-rose-500 border border-rose-500/20 font-medium">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 hover:bg-indigo-600 transition-colors duration-200"
              >
                {loading ? 'Authenticating...' : 'Sign In'}
                <ChevronRight className="h-4 w-4" />
              </button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-border"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-3 text-muted font-semibold tracking-wider text-[10px]">
                  Or
                </span>
              </div>
            </div>

            <button
              onClick={handleGuestLogin}
              className="w-full flex items-center justify-center rounded-lg border border-border bg-background/50 hover:bg-muted-bg px-4 py-2.5 text-sm font-semibold text-foreground transition-all duration-200"
            >
              Continue as Guest
            </button>
          </div>

          {/* Quick Demo Credentials Panel */}
          <div className="rounded-xl border border-border bg-muted-bg/50 p-4 text-xs">
            <div className="font-bold mb-2 text-foreground flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-indigo-500" />
              Quick Demo Access
            </div>
            <div className="grid grid-cols-2 gap-4 text-muted">
              <div>
                <span className="font-bold text-foreground block">Learner Profile:</span>
                Username: <code className="bg-muted px-1.5 py-0.5 rounded font-mono text-[10px] text-foreground">learner</code><br />
                Password: <code className="bg-muted px-1.5 py-0.5 rounded font-mono text-[10px] text-foreground">password123</code>
              </div>
              <div>
                <span className="font-bold text-foreground block">Administrator:</span>
                Username: <code className="bg-muted px-1.5 py-0.5 rounded font-mono text-[10px] text-foreground">admin</code><br />
                Password: <code className="bg-muted px-1.5 py-0.5 rounded font-mono text-[10px] text-foreground">admin123</code>
              </div>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
