import { useState, useEffect } from 'react';
import { DetectionSelector } from '@/components/DetectionSelector';
import { TextInput } from '@/components/TextInput';
import { FileInput } from '@/components/FileInput';
import { ResultCard } from '@/components/ResultCard';
import { Loader } from '@/components/Loader';
import { HistoryTable } from '@/components/HistoryTable';
import { Button } from '@/components/ui/button';
import { api } from '@/api';
import { AnalyzeResponse, HistoryItem } from '@/types';
import { toast } from 'sonner';
import { History, Sparkles } from 'lucide-react';

type DetectionType = 'text' | 'image' | 'video';

export const Dashboard = () => {
  const [detectionType, setDetectionType] = useState<DetectionType>('text');
  const [textContent, setTextContent] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const data = await api.getHistory();
      setHistory(data);
    } catch (error: any) {
      console.error('Failed to load history:', error);
    }
  };

  const handleAnalyze = async () => {
    // Validation
    if (detectionType === 'text' && !textContent.trim()) {
      toast.error('Please enter some text to analyze');
      return;
    }

    if ((detectionType === 'image' || detectionType === 'video') && !file) {
      toast.error(`Please upload a ${detectionType} file`);
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      let response: AnalyzeResponse;
      
      if (detectionType === 'text') {
        response = await api.analyzeText(textContent);
      } else {
        response = await api.analyzeFile(file!, detectionType);
      }

      setResult(response);
      toast.success('Analysis complete!');
      
      // Reload history
      await loadHistory();
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to analyze content';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setTextContent('');
    setFile(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16" data-testid="dashboard">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4 font-heading">
            AI Content Detection
          </h1>
          <p className="text-lg text-slate-600">
            Analyze text, images, and videos to detect AI-generated content
          </p>
        </div>

        {/* Main Analysis Card */}
        <div className="bg-white border border-slate-100 rounded-2xl p-8 shadow-sm mb-8" data-testid="analysis-card">
          <div className="space-y-6">
            <DetectionSelector selected={detectionType} onChange={setDetectionType} />

            {/* Input based on type */}
            {detectionType === 'text' && (
              <TextInput value={textContent} onChange={setTextContent} />
            )}

            {detectionType === 'image' && (
              <FileInput type="image" file={file} onChange={setFile} />
            )}

            {detectionType === 'video' && (
              <FileInput type="video" file={file} onChange={setFile} />
            )}

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <Button
                onClick={handleAnalyze}
                disabled={loading}
                className="bg-slate-900 text-white hover:bg-slate-800 rounded-lg px-8 py-6 font-medium shadow-sm hover:shadow-md transition-all active:scale-95 flex items-center gap-2"
                data-testid="analyze-btn"
              >
                <Sparkles className="w-5 h-5" />
                {loading ? 'Analyzing...' : 'Analyze Content'}
              </Button>
              
              {result && (
                <Button
                  onClick={handleReset}
                  variant="outline"
                  className="border-slate-200 hover:bg-slate-50 rounded-lg px-6 py-6 font-medium"
                  data-testid="reset-btn"
                >
                  Analyze Another
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && <Loader />}

        {/* Result Card */}
        {result && !loading && (
          <div className="mb-8">
            <ResultCard result={result} />
          </div>
        )}

        {/* History Section */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <History className="w-6 h-6 text-slate-700" />
              <h2 className="text-2xl font-semibold text-slate-900 font-heading">Analysis History</h2>
            </div>
            <Button
              onClick={() => setShowHistory(!showHistory)}
              variant="ghost"
              className="text-slate-600 hover:text-slate-900"
              data-testid="toggle-history-btn"
            >
              {showHistory ? 'Hide' : 'Show'}
            </Button>
          </div>
          
          {showHistory && <HistoryTable history={history} />}
        </div>
      </div>
    </div>
  );
};
