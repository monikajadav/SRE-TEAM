import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { AlertCircle } from 'lucide-react';
import Skeleton from '../ui/Skeleton';

export default function Anomalies({ workspaceId }) {
  const [loading, setLoading] = useState(true);
  const [anomaly, setAnomaly] = useState(null);

  useEffect(() => {
    async function fetchLatestAnomaly() {
      if (!workspaceId) return;
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('reviews')
          .select('id, pr_title, severity, analysis_result, created_at')
          .eq('workspace_id', workspaceId)
          .eq('severity', 'critical')
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        if (!error && data) {
          setAnomaly({
            id: `INC-${data.id.toString().substring(0, 5)}`,
            title: data.pr_title || 'Critical Code Vulnerability',
            summary: data.analysis_result ? data.analysis_result.substring(0, 80) + '...' : 'A critical failure point was actively detected in the recent intelligence sweep.',
            date: data.created_at
          });
        }
      } catch (err) {
        console.error('Error fetching anomalies widget data:', err);
      } finally {
        setLoading(false);
      }
    }
    
    fetchLatestAnomaly();
  }, [workspaceId]);

  if (loading) {
    return (
      <div className="bg-white/70 backdrop-blur-md rounded-xl border border-slate-200 p-5 shadow-sm min-h-[160px]">
        <Skeleton className="h-6 w-32 mb-4" />
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    );
  }

  if (!anomaly) {
    return (
      <div className="bg-white/70 backdrop-blur-md rounded-xl border border-slate-200 p-6 flex flex-col items-center justify-center text-center h-full shadow-sm min-h-[160px]">
        <AlertCircle className="h-8 w-8 text-slate-300 mb-2" />
        <p className="text-sm font-medium text-slate-500">No active anomalies detected.</p>
        <p className="text-xs text-slate-400 mt-1">System is fully stable.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/70 backdrop-blur-md rounded-xl border border-rose-200 shadow-sm overflow-hidden h-full flex flex-col transform transition-all hover:scale-[1.02] hover:shadow-md cursor-pointer relative">
      <div className="absolute top-0 left-0 w-1 h-full bg-rose-500"></div>
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
            SYSTEM ALERT
          </span>
          <span className="text-xs font-mono font-medium text-slate-400">{anomaly.id}</span>
        </div>
        
        <h3 className="font-bold text-slate-900 mt-1 truncate">{anomaly.title}</h3>
        <p className="text-sm text-slate-600 mt-2 line-clamp-2 leading-relaxed flex-1">
          {anomaly.summary}
        </p>
        
        <div className="mt-4 text-xs font-medium text-rose-600/80 flex items-center gap-1 group-hover:text-rose-600">
          Investigate actively &rarr;
        </div>
      </div>
    </div>
  );
}
