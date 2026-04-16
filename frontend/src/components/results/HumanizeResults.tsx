import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Copy, Check } from 'lucide-react';
import { HumanizeResponse } from '@/types';

interface HumanizeResultsProps {
  results: HumanizeResponse;
  onCopy: (text: string) => void;
  onApply: (text: string) => void;
}

export const HumanizeResults = ({ results, onCopy, onApply }: HumanizeResultsProps) => {
  return (
    <div className="space-y-4" data-testid="humanize-results">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Humanized Text</h3>
        <div className="flex gap-2">
          <Button onClick={() => onCopy(results.humanized_text)} size="sm" variant="outline" data-testid="copy-humanized-btn">
            <Copy className="w-4 h-4 mr-2" />Copy
          </Button>
          <Button onClick={() => onApply(results.humanized_text)} size="sm" data-testid="apply-humanized-btn">
            <Check className="w-4 h-4 mr-2" />Use This
          </Button>
        </div>
      </div>

      <Card className="p-4 bg-emerald-50 border-emerald-200">
        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{results.humanized_text}</p>
      </Card>

      <div className="p-3 bg-slate-50 rounded-lg">
        <p className="text-xs text-slate-600 leading-relaxed">
          <strong>Tip:</strong> The humanized version removes robotic patterns and adds natural variations.
        </p>
      </div>
    </div>
  );
};
