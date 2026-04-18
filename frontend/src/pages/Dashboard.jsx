import React, { useState, useEffect } from 'react';
import { Activity, Cpu, AlertTriangle, Database, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useParams } from 'react-router-dom';
import StatCard from '../components/dashboard/StatCard';
import MissionLedger from '../components/dashboard/MissionLedger';
import Anomalies from '../components/dashboard/Anomalies';
import DeployAnalysisModal from '../components/dashboard/DeployAnalysisModal';

export default function Dashboard() {
  const { workspaceId } = useParams();
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [stats, setStats] = useState({
    cycles: 0,
    critical: 0,
    knowledgePts: 0,
    reliability: 99.9,
  });
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    async function fetchDashboardData() {
      if (!workspaceId) return;

      try {
        setLoading(true);

        const { data: reviewsData, error: reviewsError } = await supabase
          .from('reviews')
          .select('id, pr_title, repository, status, severity, created_at')
          .eq('workspace_id', workspaceId)
          .order('created_at', { ascending: false })
          .limit(10);
        
        if (!reviewsError && reviewsData) {
          setReviews(reviewsData);
          
          setStats({
            cycles: reviewsData.length || 0,
            critical: reviewsData.filter(r => r.severity === 'critical').length || 0,
            knowledgePts: 24, // Mocked for incidents table capacity
            reliability: 99.9, // Mocked Overall Reliability
          });
        }
      } catch (err) {
        console.error('Error fetching dashboard telemetry:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, [workspaceId]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-slate-500 mt-2 text-lg">System health telemetry and active AI code reviews.</p>
        </div>
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className="group inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold shadow-sm hover:bg-indigo-700 hover:shadow-md transition-all active:scale-95"
        >
          <Plus className="h-5 w-5" />
          Deploy Analysis
        </button>
      </header>

      {/* 4-Column Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          loading={loading}
          label="Intelligence Cycles"
          value={stats.cycles.toLocaleString()}
          trend="+12%"
          Icon={Activity}
          iconColorClass="text-primary-600"
          iconBgClass="bg-primary-100"
        />
        <StatCard 
          loading={loading}
          label="Overall Reliability"
          value={`${stats.reliability}%`}
          trend="Stable"
          Icon={Cpu}
          iconColorClass="text-emerald-600"
          iconBgClass="bg-emerald-100"
        />
        <StatCard 
          loading={loading}
          label="Critical Anomalies"
          value={stats.critical.toLocaleString()}
          trend={stats.critical > 0 ? '+1' : '0'}
          Icon={AlertTriangle}
          iconColorClass="text-rose-600"
          iconBgClass="bg-rose-100"
        />
        <StatCard 
          loading={loading}
          label="Knowledge Points"
          value={stats.knowledgePts.toLocaleString()}
          trend="+5"
          Icon={Database}
          iconColorClass="text-indigo-600"
          iconBgClass="bg-indigo-100"
        />
      </div>

      {/* Primary Data Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2 items-start">
        <div className="lg:col-span-2 basis-full">
          <MissionLedger loading={loading} reviews={reviews} />
        </div>
        <div className="basis-full h-full lg:min-h-full">
          <Anomalies workspaceId={workspaceId} />
        </div>
      </div>

      <DeployAnalysisModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}
