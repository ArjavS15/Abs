import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { HistoryItem } from '@/types';
import { Badge } from '@/components/ui/badge';

interface HistoryTableProps {
  history: HistoryItem[];
}

export const HistoryTable = ({ history }: HistoryTableProps) => {
  const getBadgeVariant = (prediction: string) => {
    if (prediction === 'Human Written') return 'default';
    if (prediction === 'AI Generated') return 'destructive';
    return 'secondary';
  };

  if (history.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500" data-testid="empty-history">
        <p>No analysis history yet. Start by analyzing some content above.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm" data-testid="history-table">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50">
            <TableHead className="font-semibold">Type</TableHead>
            <TableHead className="font-semibold">Result</TableHead>
            <TableHead className="font-semibold">Confidence</TableHead>
            <TableHead className="font-semibold">Preview</TableHead>
            <TableHead className="font-semibold">Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {history.map((item) => (
            <TableRow key={item.id} data-testid="history-row">
              <TableCell className="capitalize font-medium">{item.type}</TableCell>
              <TableCell>
                <Badge variant={getBadgeVariant(item.prediction || '')} data-testid="history-badge">
                  {item.prediction}
                </Badge>
              </TableCell>
              <TableCell className="font-medium">{item.confidence?.toFixed(0)}%</TableCell>
              <TableCell className="max-w-xs truncate text-slate-600">{item.preview || 'N/A'}</TableCell>
              <TableCell className="text-slate-600">
                {new Date(item.timestamp).toLocaleDateString()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
