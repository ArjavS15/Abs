import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Copy, Check } from 'lucide-react';
import { GrammarResponse } from '@/types';

interface GrammarResultsProps {
  results: GrammarResponse;
  onApply: (text: string) => void;
  onCopy: (text: string) => void;
}

const Label = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <label className={`text-sm font-medium text-slate-700 ${className}`}>{children}</label>
);

export const GrammarResults = ({ results, onApply, onCopy }: GrammarResultsProps) => {
  return (
    <div className="space-y-4" data-testid="grammar-results">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">{results.total_errors} {results.total_errors === 1 ? 'Issue' : 'Issues'} Found</h3>
        {results.total_errors > 0 && (
          <Button onClick={() => onApply(results.corrected_text)} size="sm" variant="outline" data-testid="apply-corrections-btn">
            <Check className="w-4 h-4 mr-2" />Apply All
          </Button>
        )}
      </div>

      {results.total_errors === 0 ? (
        <Card className="p-6 bg-emerald-50 border-emerald-200">
          <p className="text-emerald-700 text-center">No grammar issues found!</p>
        </Card>
      ) : (
        <>
          <Card className="p-4 bg-slate-50">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Corrected Text</Label>
                <Button onClick={() => onCopy(results.corrected_text)} size="sm" variant="ghost" data-testid="copy-corrected-btn">
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{results.corrected_text}</p>
            </div>
          </Card>

          <div className="space-y-2" data-testid="error-list">
            <Label className="text-sm font-medium">Issues</Label>
            {results.errors.map((error, index) => (
              <Card key={index} className="p-3 border-amber-200 bg-amber-50">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-amber-900">
                    <span className="line-through">{error.word}</span>
                    {error.suggestions.length > 0 && <span className="text-emerald-600 ml-2">→ {error.suggestions[0]}</span>}
                  </p>
                  <p className="text-xs text-amber-700 mt-1">{error.message}</p>
                  <p className="text-xs text-slate-500 mt-1">{error.category}</p>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
