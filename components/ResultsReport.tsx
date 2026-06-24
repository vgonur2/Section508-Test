import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { IssuesTable, AnalysisIssue } from '@/components/IssuesTable';
import { ScoreGauge } from '@/components/ScoreGauge';

export type AnalysisResult = {
  score: number;
  grade: string;
  summary: string;
  strengths: string[];
  issues: AnalysisIssue[];
  prioritized_fixes: string[];
};

interface ResultsReportProps {
  analysis: AnalysisResult;
  filename: string;
  onReset: () => void;
}

export function ResultsReport({ analysis, filename, onReset }: ResultsReportProps) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr]">
        <div className="space-y-6">
          <Card className="p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-brand-600">Analysis completed</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">{filename}</h2>
              </div>
              <Badge variant="success">Section 508 Report</Badge>
            </div>
            <p className="mt-4 text-slate-600">Review the score, strengths, issues, and prioritized remediation steps below.</p>
          </Card>

          <ScoreGauge score={analysis.score} grade={analysis.grade} />
        </div>

        <Card className="space-y-6 p-8">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Executive summary</p>
            <p className="mt-4 text-slate-700">{analysis.summary}</p>
          </div>

          <div className="rounded-3xl bg-slate-50 p-6">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Strengths</p>
            <ul className="mt-4 space-y-3">
              {analysis.strengths.map((strength, index) => (
                <li key={index} className="flex gap-3 text-slate-700">
                  <span className="mt-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">✓</span>
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      <Card className="p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-brand-600">Key issues</p>
            <h3 className="mt-2 text-2xl font-semibold text-slate-950">Accessibility findings</h3>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Scan Another Document
          </button>
        </div>
        <div className="mt-8">
          <IssuesTable issues={analysis.issues} />
        </div>
      </Card>

      <Card className="p-8">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-brand-600">Prioritized fixes</p>
          <h3 className="mt-2 text-2xl font-semibold text-slate-950">Top recommendations</h3>
          <ol className="mt-6 space-y-4 text-slate-700">
            {analysis.prioritized_fixes.map((fix, index) => (
              <li key={index} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-start gap-4">
                  <span className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white">{index + 1}</span>
                  <p>{fix}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Card>
    </div>
  );
}
