import { motion } from 'framer-motion';
import { CheckCircle, AlertCircle, AlertTriangle } from 'lucide-react';
import { AnalyzeResponse } from '@/types';

interface ResultCardProps {
  result: AnalyzeResponse;
}

export const ResultCard = ({ result }: ResultCardProps) => {
  const getColor = () => {
    if (result.prediction === 'Human Written') return { bg: 'bg-emerald-50', text: 'text-emerald-600', icon: CheckCircle };
    if (result.prediction === 'AI Generated') return { bg: 'bg-rose-50', text: 'text-rose-600', icon: AlertCircle };
    return { bg: 'bg-amber-50', text: 'text-amber-600', icon: AlertTriangle };
  };

  const color = getColor();
  const Icon = color.icon;

  const circumference = 2 * Math.PI * 70;
  const strokeDashoffset = circumference - (result.confidence / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white border border-slate-100 rounded-2xl p-8 shadow-sm"
      data-testid="result-card"
    >
      <div className="flex flex-col md:flex-row items-center gap-8">
        {/* Circular Progress */}
        <div className="relative w-48 h-48 flex-shrink-0">
          <svg className="transform -rotate-90 w-48 h-48">
            <circle
              cx="96"
              cy="96"
              r="70"
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              className="text-slate-100"
            />
            <motion.circle
              cx="96"
              cy="96"
              r="70"
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={circumference}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className={result.prediction === 'Human Written' ? 'text-emerald-500' : result.prediction === 'AI Generated' ? 'text-rose-500' : 'text-amber-500'}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, type: 'spring' }}
              className="text-4xl font-bold text-slate-900"
              data-testid="confidence-score"
            >
              {result.confidence.toFixed(0)}%
            </motion.span>
            <span className="text-sm text-slate-500 mt-1">Confidence</span>
          </div>
        </div>

        {/* Result Info */}
        <div className="flex-1 text-center md:text-left">
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${color.bg} mb-4`}>
            <Icon className={`w-5 h-5 ${color.text}`} strokeWidth={2} />
            <span className={`font-semibold ${color.text}`} data-testid="prediction-label">{result.prediction}</span>
          </div>
          
          <h3 className="text-2xl font-bold text-slate-900 mb-2 font-heading">Analysis Complete</h3>
          <p className="text-slate-600 leading-relaxed">
            {result.prediction === 'Human Written'
              ? 'This content appears to be written by a human. Natural language patterns detected.'
              : result.prediction === 'AI Generated'
              ? 'This content shows strong indicators of AI generation. Patterns consistent with machine-generated text.'
              : 'This content contains a mix of human and AI-generated elements.'}
          </p>
          
          <div className="mt-6 flex gap-4 text-sm text-slate-500">
            <div>
              <span className="font-medium text-slate-700">Type:</span>{' '}
              <span className="capitalize">{result.type}</span>
            </div>
            <div>
              <span className="font-medium text-slate-700">Analyzed:</span>{' '}
              {new Date(result.timestamp).toLocaleString()}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
