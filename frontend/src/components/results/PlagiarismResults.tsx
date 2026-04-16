import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';
import { PlagiarismResponse } from '@/types';

interface PlagiarismResultsProps {
  results: PlagiarismResponse;
}

export const PlagiarismResults = ({ results }: PlagiarismResultsProps) => {
  const getColor = () => {
    if (results.plagiarism_percentage >= 70) return { bg: 'bg-red-100', text: 'text-red-700', icon: AlertCircle };
    if (results.plagiarism_percentage >= 30) return { bg: 'bg-amber-100', text: 'text-amber-700', icon: AlertTriangle };
    return { bg: 'bg-emerald-100', text: 'text-emerald-700', icon: CheckCircle };
  };

  const color = getColor();
  const Icon = color.icon;

  return (
    <div className="space-y-4" data-testid="plagiarism-results">
      <Card className={`p-6 ${color.bg}`}>
        <div className="flex items-center gap-4">
          <Icon className={`w-12 h-12 ${color.text}`} />
          <div className="flex-1">
            <h3 className={`text-2xl font-bold ${color.text}`}>{results.plagiarism_percentage}%</h3>
            <p className={`text-sm ${color.text}`}>{results.verdict}</p>
          </div>
        </div>
      </Card>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-slate-600">Similarity Score</span>
          <span className="font-medium">{results.plagiarism_percentage}%</span>
        </div>
        <Progress value={results.plagiarism_percentage} className="h-2" />
      </div>

      {results.matched_sources.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-slate-900">Matched Sources ({results.matched_sources.length})</h4>
          <div className="space-y-2" data-testid="matched-sources">
            {results.matched_sources.map((source, index) => (
              <Card key={index} className="p-3 border-slate-200">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <h5 className="text-sm font-medium text-slate-900">{source.title}</h5>
                    <span className="text-xs font-semibold text-amber-600">{source.similarity_score}%</span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2">{source.text_preview}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      <p className="text-xs text-slate-500">Checked against {results.total_sources_checked} sources</p>
    </div>
  );
};
