import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';

interface ParaphraseControlsProps {
  mode: 'standard' | 'fluency' | 'formal' | 'creative';
  strength: number;
  onModeChange: (mode: 'standard' | 'fluency' | 'formal' | 'creative') => void;
  onStrengthChange: (strength: number) => void;
}

export const ParaphraseControls = ({ mode, strength, onModeChange, onStrengthChange }: ParaphraseControlsProps) => {
  return (
    <div className="space-y-4 p-4 bg-slate-50 rounded-lg">
      <div className="space-y-2">
        <Label>Mode</Label>
        <Select value={mode} onValueChange={onModeChange}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="standard">Standard</SelectItem>
            <SelectItem value="fluency">Fluency</SelectItem>
            <SelectItem value="formal">Formal</SelectItem>
            <SelectItem value="creative">Creative</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <div className="flex justify-between">
          <Label>Strength</Label>
          <span className="text-sm text-slate-600">{strength}/10</span>
        </div>
        <Slider value={[strength]} onValueChange={([value]) => onStrengthChange(value)} min={1} max={10} step={1} className="w-full" />
      </div>
    </div>
  );
};
