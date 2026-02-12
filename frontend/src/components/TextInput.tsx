import { Textarea } from '@/components/ui/textarea';

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
}

export const TextInput = ({ value, onChange }: TextInputProps) => {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-700 uppercase tracking-wider">Enter Text to Analyze</label>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste your text here to check if it's AI-generated or human-written..."
        className="min-h-[200px] bg-white border-slate-200 focus:border-slate-400 focus:ring-4 focus:ring-slate-100 rounded-lg px-4 py-3 resize-none placeholder:text-slate-400"
        data-testid="text-input"
      />
    </div>
  );
};
