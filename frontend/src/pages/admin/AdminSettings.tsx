import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { api } from '@/api';
import { toast } from 'sonner';
import { SystemSettings } from '@/types';

export const AdminSettings = () => {
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await api.admin.getSettings();
      setSettings(data);
    } catch (error: any) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!settings) return;
    try {
      setSaving(true);
      await api.admin.updateSettings(settings);
      toast.success('Settings updated');
    } catch (error: any) {
      toast.error('Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) return <div>Loading...</div>;

  return (
    <div className="space-y-6" data-testid="admin-settings">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 font-heading mb-2">System Settings</h1>
        <p className="text-slate-600">Configure platform features and thresholds</p>
      </div>

      <Card className="p-6 space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Feature Toggles</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Grammar Checker</Label>
              <Switch checked={settings.grammar_checker_enabled} onCheckedChange={(val) => setSettings({...settings, grammar_checker_enabled: val})} />
            </div>
            <div className="flex items-center justify-between">
              <Label>Paraphraser</Label>
              <Switch checked={settings.paraphraser_enabled} onCheckedChange={(val) => setSettings({...settings, paraphraser_enabled: val})} />
            </div>
            <div className="flex items-center justify-between">
              <Label>Plagiarism Checker</Label>
              <Switch checked={settings.plagiarism_checker_enabled} onCheckedChange={(val) => setSettings({...settings, plagiarism_checker_enabled: val})} />
            </div>
            <div className="flex items-center justify-between">
              <Label>AI Detector</Label>
              <Switch checked={settings.ai_detector_enabled} onCheckedChange={(val) => setSettings({...settings, ai_detector_enabled: val})} />
            </div>
            <div className="flex items-center justify-between">
              <Label>Humanizer</Label>
              <Switch checked={settings.humanizer_enabled} onCheckedChange={(val) => setSettings({...settings, humanizer_enabled: val})} />
            </div>
          </div>
        </div>

        <div className="border-t pt-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Thresholds</h2>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>AI Detection Threshold (%)</Label>
              <Input type="number" min="0" max="100" value={settings.ai_detection_threshold} onChange={(e) => setSettings({...settings, ai_detection_threshold: parseFloat(e.target.value)})} />
              <p className="text-xs text-slate-500">AI probability above this threshold is flagged as AI-generated</p>
            </div>
            <div className="space-y-2">
              <Label>Plagiarism Threshold (%)</Label>
              <Input type="number" min="0" max="100" value={settings.plagiarism_threshold} onChange={(e) => setSettings({...settings, plagiarism_threshold: parseFloat(e.target.value)})} />
              <p className="text-xs text-slate-500">Similarity above this threshold indicates plagiarism</p>
            </div>
            <div className="space-y-2">
              <Label>Max File Size (MB)</Label>
              <Input type="number" min="1" max="50" value={settings.max_file_size_mb} onChange={(e) => setSettings({...settings, max_file_size_mb: parseInt(e.target.value)})} />
            </div>
          </div>
        </div>

        <div className="border-t pt-6">
          <Button onClick={handleSave} disabled={saving} className="bg-slate-900 hover:bg-slate-800" data-testid="save-settings-btn">
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </Card>
    </div>
  );
};
