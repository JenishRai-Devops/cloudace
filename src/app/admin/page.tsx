'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/store/useUserStore';
import { useQuestionStore } from '@/store/useQuestionStore';
import { Question } from '@/types';
import { DOMAINS } from '@/lib/analytics';
import { 
  ShieldAlert, 
  Plus, 
  Download, 
  Upload, 
  RotateCcw, 
  Edit, 
  Trash2, 
  AlertTriangle,
  X,
  FileCode,
  CheckCircle2,
  Trash
} from 'lucide-react';

export default function AdminPanelPage() {
  const router = useRouter();
  const { currentUser, isInitialized } = useUserStore();
  const { questions, addQuestion, updateQuestion, deleteQuestion, importQuestions, resetToSeed } = useQuestionStore();

  // Redirect if not admin
  useEffect(() => {
    if (isInitialized && (!currentUser || currentUser.role !== 'admin')) {
      router.push('/dashboard');
    }
  }, [currentUser, isInitialized, router]);

  // Modal States
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);

  // Form Fields State
  const [text, setText] = useState('');
  const [domain, setDomain] = useState(DOMAINS[0]);
  const [topic, setTopic] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('A');
  const [explanation, setExplanation] = useState('');
  const [referencesStr, setReferencesStr] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isInitialized || !currentUser || currentUser.role !== 'admin') {
    return (
      <div className="flex flex-1 items-center justify-center p-12">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          <span className="text-sm font-medium text-muted">Authorizing Administrator...</span>
        </div>
      </div>
    );
  }

  // Load question details into form for editing
  const handleOpenEdit = (q: Question) => {
    setEditingQuestion(q);
    setText(q.text);
    setDomain(q.domain);
    setTopic(q.topic);
    setOptA(q.options.A);
    setOptB(q.options.B);
    setOptC(q.options.C);
    setOptD(q.options.D);
    setCorrectAnswer(q.correctAnswer);
    setExplanation(q.explanation);
    setReferencesStr(q.references.join(', '));
    setShowAddEditModal(true);
  };

  // Open clean form for adding
  const handleOpenAdd = () => {
    setEditingQuestion(null);
    setText('');
    setDomain(DOMAINS[0]);
    setTopic('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectAnswer('A');
    setExplanation('');
    setReferencesStr('');
    setShowAddEditModal(true);
  };

  // Handle Form Submission (Add or Edit)
  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();

    const questionData = {
      text,
      domain,
      topic,
      options: {
        A: optA,
        B: optB,
        C: optC,
        D: optD,
      },
      correctAnswer,
      explanation,
      references: referencesStr ? referencesStr.split(',').map((s) => s.trim()).filter(Boolean) : [],
    };

    if (editingQuestion) {
      updateQuestion({
        ...questionData,
        id: editingQuestion.id,
      });
    } else {
      addQuestion(questionData);
    }

    setShowAddEditModal(false);
  };

  // Handle JSON Export
  const handleExport = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(questions, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'cloudace-clf-c02-questions.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Handle JSON Import
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    setImportSuccess(false);
    
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        const result = importQuestions(parsed);
        if (result.success) {
          setImportSuccess(true);
          // Flash success
          setTimeout(() => setImportSuccess(false), 3000);
        } else {
          setImportError(result.error || 'Parsing error.');
        }
      } catch (err) {
        setImportError('Invalid JSON file format.');
      }
    };
    reader.readAsText(file);
    // Reset file input value so user can upload same file again
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Domain question statistics
  const getDomainCount = (dom: string) => questions.filter((q) => q.domain === dom).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 flex-1 w-full">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5">
            <ShieldAlert className="h-8 w-8 text-indigo-500" />
            Admin Panel
          </h2>
          <p className="text-muted text-sm sm:text-base">
            Create, modify, verify, or download questions. Changes persist directly to the client local database.
          </p>
        </div>

        {/* Action controls */}
        <div className="flex flex-wrap gap-2.5 shrink-0">
          
          {/* Add question */}
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 transition-all"
          >
            <Plus className="h-4 w-4" />
            Add Question
          </button>

          {/* Import JSON */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 rounded-lg border border-border hover:bg-muted-bg px-4 py-2.5 text-xs font-semibold text-foreground transition-all"
          >
            <Upload className="h-4 w-4" />
            Import JSON
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImport}
            accept=".json"
            className="hidden"
          />

          {/* Export JSON */}
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 rounded-lg border border-border hover:bg-muted-bg px-4 py-2.5 text-xs font-semibold text-foreground transition-all"
          >
            <Download className="h-4 w-4" />
            Export JSON
          </button>

          {/* Reset seed */}
          <button
            onClick={() => setShowResetModal(true)}
            className="flex items-center gap-1.5 rounded-lg border border-border hover:bg-rose-500/10 hover:text-rose-600 hover:border-rose-500/20 px-4 py-2.5 text-xs font-semibold text-muted transition-all"
          >
            <RotateCcw className="h-4 w-4" />
            Reset to Seed
          </button>

        </div>
      </div>

      {/* Messages */}
      {importError && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 p-4 text-sm flex gap-2">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>Import Failed: {importError}</span>
        </div>
      )}

      {importSuccess && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 p-4 text-sm flex gap-2">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <span>Questions database imported and merged successfully!</span>
        </div>
      )}

      {/* Database Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-muted-bg/30 p-4 rounded-xl border border-border">
          <span className="text-[10px] text-muted font-bold uppercase tracking-wider block">Total Questions</span>
          <span className="text-2xl font-extrabold text-foreground">{questions.length}</span>
        </div>
        {DOMAINS.map((dom, idx) => (
          <div key={dom} className="bg-muted-bg/30 p-4 rounded-xl border border-border">
            <span className="text-[10px] text-muted font-bold uppercase tracking-wider block truncate">Domain {idx + 1}</span>
            <span className="text-xl font-extrabold text-foreground">{getDomainCount(dom)}</span>
          </div>
        ))}
      </div>

      {/* Questions Data Grid */}
      <div className="glass rounded-2xl border border-border overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-border bg-muted-bg/10">
          <h3 className="text-sm font-bold text-foreground">Questions Database Management</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border text-[10px] text-muted uppercase font-bold tracking-wider bg-muted-bg/5">
                <th className="px-6 py-3.5 w-24">ID</th>
                <th className="px-6 py-3.5 w-44">Domain</th>
                <th className="px-6 py-3.5">Question details</th>
                <th className="px-6 py-3.5 w-16 text-center">Key</th>
                <th className="px-6 py-3.5 w-24 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {questions.map((q) => (
                <tr key={q.id} className="hover:bg-muted-bg/25 transition-colors text-xs text-muted font-medium">
                  <td className="px-6 py-4 font-mono text-[10px] font-bold text-foreground">
                    {q.id.replace('clf-q-', '')}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-block max-w-[150px] truncate" title={q.domain}>
                      {q.domain}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-foreground font-semibold">
                    <p className="line-clamp-2 leading-relaxed max-w-[400px] xl:max-w-[600px]">{q.text}</p>
                    <span className="text-[10px] text-muted font-medium">{q.topic}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-bold px-2 py-0.5 rounded text-[10px]">
                      {q.correctAnswer}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-1 shrink-0">
                    <button
                      onClick={() => handleOpenEdit(q)}
                      className="p-1.5 text-indigo-500 hover:bg-indigo-500/10 rounded transition-colors"
                      title="Edit Question"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setShowDeleteModal(q.id)}
                      className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded transition-colors"
                      title="Delete Question"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Question Modal */}
      {showAddEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass max-w-2xl w-full rounded-2xl border border-border p-6 shadow-2xl bg-background space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                <FileCode className="h-5 w-5 text-indigo-500" />
                {editingQuestion ? 'Edit Question Details' : 'Create New AWS Question'}
              </h3>
              <button 
                onClick={() => setShowAddEditModal(false)}
                className="text-muted hover:text-foreground p-1 rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestion} className="space-y-4">
              
              {/* Domain & Topic */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted mb-1.5">Domain</label>
                  <select
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    className="block w-full rounded-lg border border-border bg-background py-2 px-3 text-foreground sm:text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    {DOMAINS.map((dom) => (
                      <option key={dom} value={dom}>{dom}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted mb-1.5">Topic</label>
                  <input
                    type="text"
                    required
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Identity and Access Management"
                    className="block w-full rounded-lg border border-border bg-background py-2 px-3 text-foreground sm:text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Question Text */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted mb-1.5">Question Text</label>
                <textarea
                  required
                  rows={3}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Insert the AWS CLF-C02 question prompt here..."
                  className="block w-full rounded-lg border border-border bg-background py-2 px-3 text-foreground sm:text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Multiple Choice Options */}
              <div className="space-y-3">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-muted">Answer Options</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex gap-2 items-center">
                    <span className="w-5 h-5 rounded bg-muted-bg text-muted font-bold text-xs flex items-center justify-center shrink-0 border border-border">A</span>
                    <input
                      type="text"
                      required
                      value={optA}
                      onChange={(e) => setOptA(e.target.value)}
                      placeholder="Option A text"
                      className="block w-full rounded-lg border border-border bg-background py-1.5 px-3 text-foreground sm:text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="flex gap-2 items-center">
                    <span className="w-5 h-5 rounded bg-muted-bg text-muted font-bold text-xs flex items-center justify-center shrink-0 border border-border">B</span>
                    <input
                      type="text"
                      required
                      value={optB}
                      onChange={(e) => setOptB(e.target.value)}
                      placeholder="Option B text"
                      className="block w-full rounded-lg border border-border bg-background py-1.5 px-3 text-foreground sm:text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="flex gap-2 items-center">
                    <span className="w-5 h-5 rounded bg-muted-bg text-muted font-bold text-xs flex items-center justify-center shrink-0 border border-border">C</span>
                    <input
                      type="text"
                      required
                      value={optC}
                      onChange={(e) => setOptC(e.target.value)}
                      placeholder="Option C text"
                      className="block w-full rounded-lg border border-border bg-background py-1.5 px-3 text-foreground sm:text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="flex gap-2 items-center">
                    <span className="w-5 h-5 rounded bg-muted-bg text-muted font-bold text-xs flex items-center justify-center shrink-0 border border-border">D</span>
                    <input
                      type="text"
                      required
                      value={optD}
                      onChange={(e) => setOptD(e.target.value)}
                      placeholder="Option D text"
                      className="block w-full rounded-lg border border-border bg-background py-1.5 px-3 text-foreground sm:text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Correct answer Selection */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted mb-1.5">Correct Answer Key</label>
                <select
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value)}
                  className="block w-full rounded-lg border border-border bg-background py-2 px-3 text-foreground sm:text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </select>
              </div>

              {/* Explanation */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted mb-1.5">Explanations</label>
                <textarea
                  required
                  rows={3}
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Detail why the correct answer is right and why others are wrong..."
                  className="block w-full rounded-lg border border-border bg-background py-2 px-3 text-foreground sm:text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* References */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted mb-1.5">References (Comma-separated list)</label>
                <input
                  type="text"
                  value={referencesStr}
                  onChange={(e) => setReferencesStr(e.target.value)}
                  placeholder="e.g. AWS IAM Developer Guide, AWS Security Best Practices"
                  className="block w-full rounded-lg border border-border bg-background py-2 px-3 text-foreground sm:text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowAddEditModal(false)}
                  className="rounded-lg border border-border px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted-bg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-500 hover:bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/20"
                >
                  Save Question
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Delete Question Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass max-w-md w-full rounded-2xl border border-border p-6 bg-background space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-foreground">Delete Question?</h3>
            <p className="text-sm text-muted leading-relaxed">
              Are you sure you want to delete question <strong>{showDeleteModal.replace('clf-q-', '')}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end pt-2">
              <button
                onClick={() => setShowDeleteModal(null)}
                className="rounded-lg border border-border px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted-bg"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteQuestion(showDeleteModal);
                  setShowDeleteModal(null);
                }}
                className="rounded-lg bg-rose-500 hover:bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-rose-500/20"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Reset Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass max-w-md w-full rounded-2xl border border-border p-6 bg-background space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-foreground">Reset Database to Seed?</h3>
            <p className="text-sm text-muted leading-relaxed">
              This will overwrite all custom questions and modifications, restoring the database to the default 30 questions.
            </p>
            <div className="flex gap-3 justify-end pt-2">
              <button
                onClick={() => setShowResetModal(false)}
                className="rounded-lg border border-border px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted-bg"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  resetToSeed();
                  setShowResetModal(false);
                }}
                className="rounded-lg bg-rose-500 hover:bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-rose-500/20"
              >
                Yes, Reset Database
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
