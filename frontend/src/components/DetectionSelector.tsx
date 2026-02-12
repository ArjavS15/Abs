import { FileText, Image, Video } from 'lucide-react';

type DetectionType = 'text' | 'image' | 'video';

interface DetectionSelectorProps {
  selected: DetectionType;
  onChange: (type: DetectionType) => void;
}

export const DetectionSelector = ({ selected, onChange }: DetectionSelectorProps) => {
  const options: { type: DetectionType; label: string; icon: any }[] = [
    { type: 'text', label: 'Text', icon: FileText },
    { type: 'image', label: 'Image', icon: Image },
    { type: 'video', label: 'Video', icon: Video },
  ];

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-700 uppercase tracking-wider">Detection Type</label>
      <div className="bg-slate-50 p-1.5 rounded-xl flex gap-1.5" data-testid="detection-selector">
        {options.map(({ type, label, icon: Icon }) => (
          <button
            key={type}
            onClick={() => onChange(type)}
            data-testid={`detection-type-${type}`}
            className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
              selected === type
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Icon className="w-4 h-4" strokeWidth={2} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};
