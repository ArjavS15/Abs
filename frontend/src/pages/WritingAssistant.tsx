import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Upload, FileText, CheckCircle, RefreshCw, Copy, AlertCircle } from 'lucide-react';
import { api } from '@/api';
import { toast } from 'sonner';
import { GrammarResults } from '@/components/results/GrammarResults';
import { ParaphraseResults } from '@/components/results/ParaphraseResults';
import { PlagiarismResults } from '@/components/results/PlagiarismResults';
import { AIDetectorResults } from '@/components/results/AIDetectorResults';
import { HumanizeResults } from '@/components/results/HumanizeResults';
import { FileUploader } from '@/components/FileUploader';
import { ParaphraseControls } from '@/components/ParaphraseControls';

export const WritingAssistant = () => {
  const [text, setText] = useState('');
  const [activeTab, setActiveTab] = useState('grammar');
  const [loading, setLoading] = useState(false);
  
  const [grammarResults, setGrammarResults] = useState<any>(null);
  const [paraphraseResults, setParaphraseResults] = useState<any>(null);
  const [plagiarismResults, setPlagiarismResults] = useState<any>(null);
  const [aiDetectorResults, setAIDetectorResults] = useState<any>(null);
  const [humanizeResults, setHumanizeResults] = useState<any>(null);
  
  const [paraphraseMode, setParaphraseMode] = useState<'standard' | 'fluency' | 'formal' | 'creative'>('standard');
  const [paraphraseStrength, setParaphraseStrength] = useState(5);

  const handleFileUpload = async (file: File) => {
    try {
      setLoading(true);
      const result = await api.uploadFile(file);
      setText(result.extracted_text);
      toast.success(`Text extracted from ${file.name}`);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to upload file');
    } finally {
      setLoading(false);
    }
  };

  const handleGrammarCheck = async () => {
    if (!text.trim()) { toast.error('Please enter some text'); return; }
    try {
      setLoading(true);
      const result = await api.checkGrammar(text);
      setGrammarResults(result);
      toast.success(`Found ${result.total_errors} issues`);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to check grammar');
    } finally {
      setLoading(false);
    }
  };

  const handleParaphrase = async () => {
    if (!text.trim()) { toast.error('Please enter some text'); return; }
    try {
      setLoading(true);
      const result = await api.paraphrase({ text, mode: paraphraseMode, strength: paraphraseStrength });
      setParaphraseResults(result);
      toast.success('Text paraphrased');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePlagiarismCheck = async () => {
    if (!text.trim()) { toast.error('Please enter some text'); return; }
    try {
      setLoading(true);
      const result = await api.checkPlagiarism(text);
      setPlagiarismResults(result);
      toast.success('Plagiarism check complete');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAIDetection = async () => {
    if (!text.trim()) { toast.error('Please enter some text'); return; }
    try {
      setLoading(true);
      const result = await api.detectAI(text);
      setAIDetectorResults(result);
      toast.success('AI detection complete');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const handleHumanize = async () => {
    if (!text.trim()) { toast.error('Please enter some text'); return; }
    try {
      setLoading(true);
      const result = await api.humanize(text);
      setHumanizeResults(result);
      toast.success('Text humanized');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (textToCopy: string) => {
    navigator.clipboard.writeText(textToCopy);
    toast.success('Copied');
  };

  const applyCorrection = (corrected: string) => {
    setText(corrected);
    toast.success('Applied');
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16" data-testid="writing-assistant">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4 font-heading">AI Writing Assistant</h1>
          <p className="text-lg text-slate-600">Check grammar, paraphrase, detect plagiarism, identify AI content, and humanize text</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="p-6 bg-white border-slate-200" data-testid="text-editor-panel">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-slate-900 font-heading">Your Text</h2>
                <FileUploader onUpload={handleFileUpload} loading={loading} />
              </div>
              <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste or type your text here, or upload a document..." className="min-h-[400px] bg-white border-slate-200 focus:border-slate-400 focus:ring-4 focus:ring-slate-100 rounded-lg resize-none" data-testid="main-text-input" />
              <div className="flex items-center justify-between text-sm text-slate-500">
                <span>{text.length} characters</span>
                <span>{text.split(/\s+/).filter(w => w).length} words</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-white border-slate-200" data-testid="results-panel">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <TabsList className="grid grid-cols-5 bg-slate-100" data-testid="tools-tabs">
                <TabsTrigger value="grammar" data-testid="tab-grammar">Grammar</TabsTrigger>
                <TabsTrigger value="paraphrase" data-testid="tab-paraphrase">Paraphrase</TabsTrigger>
                <TabsTrigger value="plagiarism" data-testid="tab-plagiarism">Plagiarism</TabsTrigger>
                <TabsTrigger value="ai-detect" data-testid="tab-ai-detect">AI Detect</TabsTrigger>
                <TabsTrigger value="humanize" data-testid="tab-humanize">Humanize</TabsTrigger>
              </TabsList>

              <TabsContent value="grammar" className="space-y-4">
                <Button onClick={handleGrammarCheck} disabled={loading || !text.trim()} className="w-full bg-slate-900 hover:bg-slate-800" data-testid="check-grammar-btn">
                  <CheckCircle className="w-4 h-4 mr-2" />{loading ? 'Checking...' : 'Check Grammar'}
                </Button>
                {grammarResults && <GrammarResults results={grammarResults} onApply={applyCorrection} onCopy={copyToClipboard} />}
              </TabsContent>

              <TabsContent value="paraphrase" className="space-y-4">
                <ParaphraseControls mode={paraphraseMode} strength={paraphraseStrength} onModeChange={setParaphraseMode} onStrengthChange={setParaphraseStrength} />
                <Button onClick={handleParaphrase} disabled={loading || !text.trim()} className="w-full bg-slate-900 hover:bg-slate-800" data-testid="paraphrase-btn">
                  <RefreshCw className="w-4 h-4 mr-2" />{loading ? 'Paraphrasing...' : 'Paraphrase Text'}
                </Button>
                {paraphraseResults && <ParaphraseResults results={paraphraseResults} onCopy={copyToClipboard} onApply={applyCorrection} />}
              </TabsContent>

              <TabsContent value="plagiarism" className="space-y-4">
                <Button onClick={handlePlagiarismCheck} disabled={loading || !text.trim()} className="w-full bg-slate-900 hover:bg-slate-800" data-testid="check-plagiarism-btn">
                  <FileText className="w-4 h-4 mr-2" />{loading ? 'Checking...' : 'Check Plagiarism'}
                </Button>
                {plagiarismResults && <PlagiarismResults results={plagiarismResults} />}
              </TabsContent>

              <TabsContent value="ai-detect" className="space-y-4">
                <Button onClick={handleAIDetection} disabled={loading || !text.trim()} className="w-full bg-slate-900 hover:bg-slate-800" data-testid="detect-ai-btn">
                  <AlertCircle className="w-4 h-4 mr-2" />{loading ? 'Analyzing...' : 'Detect AI Content'}
                </Button>
                {aiDetectorResults && <AIDetectorResults results={aiDetectorResults} />}
              </TabsContent>

              <TabsContent value="humanize" className="space-y-4">
                <Button onClick={handleHumanize} disabled={loading || !text.trim()} className="w-full bg-slate-900 hover:bg-slate-800" data-testid="humanize-btn">
                  <RefreshCw className="w-4 h-4 mr-2" />{loading ? 'Humanizing...' : 'Humanize Text'}
                </Button>
                {humanizeResults && <HumanizeResults results={humanizeResults} onCopy={copyToClipboard} onApply={applyCorrection} />}
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </div>
    </div>
  );
};
