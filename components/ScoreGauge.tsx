import { Progress } from '@/components/ui/Progress';

interface ScoreGaugeProps {
  score: number;
  grade: string;
}

const getIntensity = (score: number) => {
  if (score <= 20) return { label: 'Critical', color: 'bg-rose-500', ring: 'from-rose-300 to-rose-500' };
  if (score <= 35) return { label: 'Moderate', color: 'bg-amber-500', ring: 'from-amber-300 to-amber-500' };
  return { label: 'Strong', color: 'bg-emerald-500', ring: 'from-emerald-300 to-emerald-500' };
};

export function ScoreGauge({ score, grade }: ScoreGaugeProps) {
  const intensity = getIntensity(score);
  const percent = Math.min(100, Math.max(0, (score / 50) * 100));

  return (
    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8 shadow-sm">
      <div className="grid gap-6 lg:grid-cols-[180px_1fr] lg:items-center">
        <div className="relative flex h-44 w-44 items-center justify-center rounded-full bg-white shadow-soft">
          <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${intensity.ring} opacity-20`} />
          <div className="relative flex h-32 w-32 items-center justify-center rounded-full bg-slate-950 text-center text-white">
            <div>
              <p className="text-5xl font-semibold">{score}</p>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-300">/50</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className={`inline-flex h-3 w-3 rounded-full ${intensity.color}`} />
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Risk level</p>
          </div>
          <div className="space-y-2">
            <p className="text-3xl font-semibold text-slate-950">Grade {grade}</p>
            <p className="text-sm text-slate-600">{intensity.label} accessibility posture with focused improvement opportunities.</p>
          </div>
          <Progress value={score} className="mt-4" />
          <p className="text-sm text-slate-500">Assessment is based on Section 508 and WCAG 2.1 Level AA best practices.</p>
        </div>
      </div>
    </div>
  );
}
