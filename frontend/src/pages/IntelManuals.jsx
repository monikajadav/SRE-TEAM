import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { BookOpen, ShieldCheck, FileText, ExternalLink } from 'lucide-react';
import { useParams } from 'react-router-dom';
import Skeleton from '../components/ui/Skeleton';

export default function IntelManuals() {
  const { workspaceId } = useParams();
  const [loading, setLoading] = useState(true);
  const [intel, setIntel] = useState([]);
  const [manuals, setManuals] = useState([]);

  useEffect(() => {
    async function fetchIntel() {
      try {
        setLoading(true);
        // Simulating a fetch logic. In a real environment, these would be dedicated tables.
        // We will fetch mocked incidents/intel scoped to the workspace or global.
        const { data: alerts } = await supabase
          .from('incidents')
          .select('title, description, created_at')
          .eq('workspace_id', workspaceId)
          .limit(3);
          
        setIntel(alerts || []);
        
        // Mocking SOPs since they might be static or fetched from a separate docs repo
        setManuals([
          { id: 1, title: 'Zero-Downtime Migration Playbook', category: 'Database', date: '2025-10-12' },
          { id: 2, title: 'Handling Rate Limit Exhaustion', category: 'API Edge', date: '2025-11-05' },
          { id: 3, title: 'Emergency Rollback Sequence', category: 'CI/CD Pipelines', date: '2026-02-28' },
        ]);
        
      } catch (err) {
        console.error('Error fetching intel:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchIntel();
  }, [workspaceId]);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Security Intel & Manuals</h1>
        <p className="text-slate-500 mt-2 text-lg">Active protocol directives and standard operating procedures (SOPs).</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Security Intel Section */}
        <section className="bg-white/70 backdrop-blur-md rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Active Intel Protocols</h2>
          </div>
          
          <div className="space-y-4 flex-1">
            {loading ? (
              [1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)
            ) : intel.length > 0 ? (
              intel.map((alert, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-indigo-100 bg-indigo-50/50 hover:bg-indigo-50 transition-colors">
                  <h3 className="font-semibold text-slate-900 flex justify-between items-start">
                    {alert.title}
                    <span className="text-xs text-indigo-500 font-medium whitespace-nowrap ml-4">
                      {new Date(alert.created_at).toLocaleDateString()}
                    </span>
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {alert.description}
                  </p>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-500 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                <ShieldCheck className="h-8 w-8 text-slate-400 mb-2 opacity-50" />
                <p>No active security intelligence protocols triggered for this workspace.</p>
              </div>
            )}
          </div>
        </section>

        {/* Field Manuals Section */}
        <section className="bg-white/70 backdrop-blur-md rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-slate-100 rounded-lg text-slate-600">
              <BookOpen className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Field Manuals (SOPs)</h2>
          </div>
          
          <div className="space-y-3 flex-1">
            {loading ? (
              [1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)
            ) : (
              manuals.map(manual => (
                <a 
                  key={manual.id} 
                  href="#" 
                  className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm transition-all"
                >
                  <div className="flex items-start sm:items-center gap-4">
                    <FileText className="h-5 w-5 text-slate-400 group-hover:text-primary-600 transition-colors shrink-0 mt-1 sm:mt-0" />
                    <div>
                      <h3 className="font-semibold text-slate-800 group-hover:text-primary-700 transition-colors">
                        {manual.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 sm:mt-0 opacity-80">{manual.category}</p>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-slate-300 group-hover:text-primary-500 opacity-0 group-hover:opacity-100 transition-all shrink-0 mt-2 sm:mt-0" />
                </a>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
