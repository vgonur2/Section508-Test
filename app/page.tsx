'use client';

import { useState } from 'react';
import { UploadZone } from '@/components/UploadZone';
import { ResultsReport } from '@/components/ResultsReport';
import { parseFile } from '@/lib/parseFile';

type AnalysisIssue = {
  criterion: string;
  severity: 'Critical' | 'Major' | 'Minor';
  finding: string;
  recommendation: string;
};

type AnalysisResult = {
  score: number;
  grade: string;
  summary: string;
  strengths: string[];
  issues: AnalysisIssue[];
  prioritized_fixes: string[];
};

export default function HomePage() {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [parsing, setParsing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filename, setFilename] = useState<string>('');

  async function handleFile(file: File) {
    setError(null);
    setAnalysis(null);
    setFilename(file.name);
    setParsing(true);

    try {
      const text = await parseFile(file);
      setParsing(false);

      setSubmitting(true);
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      const body = await response.json();
      if (!response.ok) {
        throw new Error(body?.error || 'Analysis request failed');
      }

      setAnalysis(body);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze document.');
    } finally {
      setParsing(false);
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-10 rounded-3xl bg-white p-8 shadow-soft border border-slate-200">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="mb-3 text-sm uppercase tracking-[0.28em] text-brand-600">Section 508 Compliance</p>
              <h1 className="text-4xl font-semibold text-slate-950 sm:text-5xl">Accessibility Compliance Checker</h1>
              <p className="mt-4 max-w-2xl text-slate-600 sm:text-lg">
                Upload a PDF or Word document and receive a structured Section 508 / WCAG 2.1 Level AA accessibility report.
              </p>
            </div>
            <div className="rounded-3xl bg-brand-900/5 px-6 py-5 text-right text-sm text-slate-700 ring-1 ring-brand-500/10 sm:px-8">
              <p className="font-semibold text-brand-900">Secure report flow</p>
              <p className="mt-2">Client-side parsing, configurable AI provider, and clear remediation guidance.</p>
            </div>
          </div>
        </header>

        <section className="flex-1">
          {analysis ? (
            <ResultsReport analysis={analysis} filename={filename} onReset={() => setAnalysis(null)} />
          ) : (
            <div className="space-y-6">
              <UploadZone onFileSelected={handleFile} disabled={parsing || submitting} />

              {(parsing || submitting) && (
                <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-soft">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full border border-brand-500/20 bg-brand-500/10 text-brand-700 shadow-inner shadow-brand-200/50">
                      <span className="flex h-full w-full items-center justify-center text-xl animate-spin">⟳</span>
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-slate-950">Processing document</p>
                      <p className="text-slate-600">{parsing ? 'Parsing text from your file...' : 'Analyzing with the AI auditor...'}</p>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-rose-900 shadow-soft">
                  <p className="font-semibold">Error</p>
                  <p className="mt-2 text-sm">{error}</p>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
