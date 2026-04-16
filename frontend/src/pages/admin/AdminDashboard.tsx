import { useState, useEffect } from 'react';
import { Users, Activity, BarChart3, Settings, FileText, Shield } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { api } from '@/api';
import { toast } from 'sonner';
import { AdminAnalytics } from '@/types';

export const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await api.admin.getAnalytics();
      setAnalytics(data);
    } catch (error: any) {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading || !analytics) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="space-y-8" data-testid="admin-dashboard">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 font-heading mb-2">Admin Dashboard</h1>
        <p className="text-slate-600">Platform overview and statistics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="p-6 bg-gradient-to-br from-blue-50 to-white border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Total Users</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{analytics.users.total}</p>
              <p className="text-xs text-emerald-600 mt-1">{analytics.users.active} active</p>
            </div>
            <Users className="w-12 h-12 text-blue-500" />
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-purple-50 to-white border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Total Checks</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{analytics.checks.total}</p>
              <p className="text-xs text-slate-500 mt-1">All operations</p>
            </div>
            <Activity className="w-12 h-12 text-purple-500" />
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-emerald-50 to-white border-emerald-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">AI Detected</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{analytics.ai_detection_stats.ai_generated}</p>
              <p className="text-xs text-slate-500 mt-1">vs {analytics.ai_detection_stats.human_written} human</p>
            </div>
            <Shield className="w-12 h-12 text-emerald-500" />
          </div>
        </Card>
      </div>

      {/* Operations Breakdown */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4 font-heading">Operations Breakdown</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-600">Grammar Checks</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{analytics.checks.grammar}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-600">Plagiarism Checks</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{analytics.checks.plagiarism}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-600">AI Detections</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{analytics.checks.ai_detection}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-600">Paraphrases</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{analytics.checks.paraphrase}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-600">Humanizations</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{analytics.checks.humanize}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-600">File Uploads</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{analytics.checks.file_uploads}</p>
          </div>
        </div>
      </Card>

      {/* AI Detection Stats */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4 font-heading">AI Detection Statistics</h2>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-600">AI Generated</span>
              <span className="font-medium">{analytics.ai_detection_stats.ai_generated} ({analytics.ai_detection_stats.total_analyzed > 0 ? Math.round((analytics.ai_detection_stats.ai_generated / analytics.ai_detection_stats.total_analyzed) * 100) : 0}%)</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2">
              <div className="bg-rose-500 h-2 rounded-full" style={{ width: `${analytics.ai_detection_stats.total_analyzed > 0 ? (analytics.ai_detection_stats.ai_generated / analytics.ai_detection_stats.total_analyzed) * 100 : 0}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-600">Human Written</span>
              <span className="font-medium">{analytics.ai_detection_stats.human_written} ({analytics.ai_detection_stats.total_analyzed > 0 ? Math.round((analytics.ai_detection_stats.human_written / analytics.ai_detection_stats.total_analyzed) * 100) : 0}%)</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2">
              <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${analytics.ai_detection_stats.total_analyzed > 0 ? (analytics.ai_detection_stats.human_written / analytics.ai_detection_stats.total_analyzed) * 100 : 0}%` }} />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
