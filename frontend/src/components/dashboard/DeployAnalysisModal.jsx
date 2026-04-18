import React, { useState } from 'react';
import { Play, X, GitBranch, ShieldAlert } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

export default function DeployAnalysisModal({ isOpen, onClose }) {
  const [repoStr, setRepoStr] = useState('');
  const [isDeploying, setIsDeploying] = useState(false);
  const navigate = useNavigate();
  const { workspaceId } = useParams();

  if (!isOpen) return null;

  const handleDeploy = (e) => {
    e.preventDefault();
    if (!repoStr) return;
    
    setIsDeploying(true);
    // Simulate API spin up delay
    setTimeout(() => {
      setIsDeploying(false);
      onClose();
      // Redirect to the Analysis page to continue work
      navigate(`/${workspaceId}/analysis`);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      ></div>
      
      {/* Modal Content */}
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200 overflow-hidden">
        <div className="absolute top-0 right-0 p-4">
          <button 
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-8">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-6 border border-indigo-100 shadow-sm">
            <ShieldAlert className="h-6 w-6" />
          </div>
          
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Deploy Intelligence Sweep</h2>
          <p className="text-slate-500 mt-2 text-sm leading-relaxed">
            Targets a GitHub repository branch with the AI Analysis Engine to actively identify regression and logic anomalies.
          </p>

          <form onSubmit={handleDeploy} className="mt-8 space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Target Repository Context</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <GitBranch className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g., org-name/sre-layer-dashboard"
                  value={repoStr}
                  onChange={(e) => setRepoStr(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 bg-slate-50 transition-all text-slate-900 font-medium"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isDeploying || !repoStr}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:bg-indigo-700 shadow-sm disabled:opacity-70 transition-all"
              >
                {isDeploying ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Play className="w-4 h-4 fill-current" />
                )}
                Initialize Sweep
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
