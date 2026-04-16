import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Copy, Check } from 'lucide-react';
import { ParaphraseResponse } from '@/types';

interface ParaphraseResultsProps {
  results: ParaphraseResponse;
  onCopy: (text: string) => void;
  onApply: (text: string) => void;
}

export const ParaphraseResults = ({ results, onCopy, onApply }: ParaphraseResultsProps) => {
  return (
    <div className="space-y-4" data-testid="paraphrase-results">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Paraphrased Text</h3>
        <div className="flex gap-2">
          <Button onClick={() => onCopy(results.paraphrased_text)} size="sm" variant="outline" data-testid="copy-paraphrased-btn">
            <Copy className="w-4 h-4 mr-2" />Copy
          </Button>
          <Button onClick={() => onApply(results.paraphrased_text)} size="sm" data-testid="apply-paraphrased-btn">
            <Check className="w-4 h-4 mr-2" />Use This
          </Button>
        </div>
      </div>
      <Card className="p-4 bg-slate-50">
        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{results.paraphrased_text}</p>
      </Card>
      <div className="flex items-center gap-4 text-sm text-slate-500">
        <span className="capitalize">Mode: <strong>{results.mode}</strong></span>
        <span>Strength: <strong>{results.strength}/10</strong></span>
      </div>
    </div>
  );
};
