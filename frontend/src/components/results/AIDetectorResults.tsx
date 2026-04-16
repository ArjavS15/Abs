import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Bot, User } from 'lucide-react';
import { AIDetectorResponse } from '@/types';

interface AIDetectorResultsProps {
  results: AIDetectorResponse;
}

export const AIDetectorResults = ({ results }: AIDetectorResultsProps) => {
  const isAI = results.is_ai;
  const color = isAI 
    ? { bg: 'bg-rose-100', text: 'text-rose-700', icon: Bot }
    : { bg: 'bg-emerald-100', text: 'text-emerald-700', icon: User };
  
  const Icon = color.icon;

  return (
    <div className="space-y-4" data-testid="ai-detector-results">
      <Card className={`p-6 ${color.bg}`}>
        <div className="flex items-center gap-4">
          <Icon className={`w-12 h-12 ${color.text}`} />
          <div className="flex-1">
            <h3 className={`text-2xl font-bold ${color.text}`}>{results.verdict}</h3>
            <p className={`text-sm ${color.text}`}>{results.ai_probability.toFixed(1)}% AI probability</p>
          </div>
        </div>
      </Card>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-slate-600">AI Probability</span>
          <span className="font-medium">{results.ai_probability.toFixed(1)}%</span>
        </div>
        <Progress value={results.ai_probability} className="h-2" />
      </div>

      <Card className="p-4 bg-slate-50">
        <h4 className="text-sm font-semibold text-slate-900 mb-2">Analysis</h4>
        <p className="text-sm text-slate-700 leading-relaxed">{results.reasoning}</p>
      </Card>

      <div className="flex items-center gap-4 text-xs text-slate-500">
        <span>Confidence: <strong>{results.confidence_score.toFixed(1)}%</strong></span>
        <span>Threshold: <strong>{results.threshold}%</strong></span>
      </div>
    </div>
  );
};
