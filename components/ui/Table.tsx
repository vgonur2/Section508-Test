import { ReactNode } from 'react';

interface TableProps {
  children: ReactNode;
  className?: string;
}

export function Table({ children, className = '' }: TableProps) {
  return (
    <div className={`w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft ${className}`}>
      <table className="min-w-full border-collapse text-left text-sm">{children}</table>
    </div>
  );
}

export function TableHeader({ children }: { children: ReactNode }) {
  return (
    <thead className="bg-slate-50 text-slate-500 uppercase tracking-[0.12em] text-xs font-semibold">
      {children}
    </thead>
  );
}

export function TableBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-slate-200">{children}</tbody>;
}

export function TableRow({ children }: { children: ReactNode }) {
  return <tr className="border-t border-slate-200 hover:bg-slate-50">{children}</tr>;
}

export function TableHead({ children }: { children: ReactNode }) {
  return <th className="px-6 py-4 font-medium text-slate-600">{children}</th>;
}

export function TableCell({ children }: { children: ReactNode }) {
  return <td className="px-6 py-4 align-top text-slate-700">{children}</td>;
}
