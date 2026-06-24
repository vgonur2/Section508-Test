import { Badge } from '@/components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';

export type AnalysisIssue = {
  criterion: string;
  severity: 'Critical' | 'Major' | 'Minor';
  finding: string;
  recommendation: string;
};

interface IssuesTableProps {
  issues: AnalysisIssue[];
}

function severityVariant(severity: string) {
  if (severity === 'Critical') return 'critical';
  if (severity === 'Major') return 'warning';
  return 'default';
}

export function IssuesTable({ issues }: IssuesTableProps) {
  return (
    <Table className="overflow-visible">
      <TableHeader>
        <TableRow>
          <TableHead>Criterion</TableHead>
          <TableHead>Severity</TableHead>
          <TableHead>Finding</TableHead>
          <TableHead>Recommendation</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {issues.map((issue) => (
          <TableRow key={`${issue.criterion}-${issue.severity}-${issue.finding}`}>
            <TableCell>{issue.criterion}</TableCell>
            <TableCell>
              <Badge variant={severityVariant(issue.severity)}>{issue.severity}</Badge>
            </TableCell>
            <TableCell>{issue.finding}</TableCell>
            <TableCell>{issue.recommendation}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
