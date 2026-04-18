import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Play, Code2, GitMerge } from 'lucide-react';

export default function AnalysisEngine() {
  const [activeTab, setActiveTab] = useState('raw'); // 'raw' | 'github'
  const [inputContent, setInputContent] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [result, setResult] = useState('');

  const handleAnalyze = async () => {
    if (!inputContent.trim()) return;

    try {
      setStatus('loading');
      setResult('');

      // Send analysis target to Python backend API
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: activeTab,
          content: inputContent,
          workspace_id: 'default-workspace'
        }),
      });

      if (!response.ok) {
        throw new Error('Analysis failed');
      }

      const data = await response.json();
      setResult(data.analysis || data.message || "No suggestions provided by AI.");
      setStatus('success');
    } catch (err) {
      console.error('Error running analysis:', err);
      setStatus('error');
      setResult('**Error:** Failed to connect to Analysis Engine backend. Make sure the Python server is running at ' + import.meta.env.VITE_API_URL);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Analysis Engine</h1>
        <p className="text-slate-500 mt-2 text-lg">Manually trigger the Autonomous AI to inspect code structure, logic, and alignment with memory.</p>
      </header>

      <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        {/* Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50/50">
          <button
            onClick={() => setActiveTab('raw')}
            className={`flex-1 py-4 flex justify-center items-center gap-2 font-semibold text-sm transition-colors ${
              activeTab === 'raw' 
                ? 'bg-white text-primary-600 border-b-2 border-primary-600' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Code2 className="h-5 w-5" />
            Raw Code Diff
          </button>
          <button
            onClick={() => setActiveTab('github')}
            className={`flex-1 py-4 flex justify-center items-center gap-2 font-semibold text-sm transition-colors ${
              activeTab === 'github' 
                ? 'bg-white text-primary-600 border-b-2 border-primary-600' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
            }`}
          >
            <GitMerge className="h-5 w-5" />
            GitHub PR URL
          </button>
        </div>

        {/* Input Area */}
        <div className="p-6 pb-0">
          <textarea
            rows={10}
            placeholder={activeTab === 'raw' 
              ? "Paste your raw code or diff here for immediate AI inspection..." 
              : "https://github.com/your-org/your-repo/pull/123"
            }
            value={inputContent}
            onChange={(e) => setInputContent(e.target.value)}
            className={`w-full px-4 py-4 rounded-xl border focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-inner transition-all ${
              activeTab === 'raw' 
                ? 'border-slate-700 bg-slate-900 text-slate-200 font-mono text-sm selection:bg-primary-500/30'
                : 'border-slate-200 bg-white/50 text-slate-900 font-medium'
            }`}
          />
        </div>

        {/* Action Bar */}
        <div className="p-6 flex justify-between items-center">
          <p className="text-sm text-slate-400 font-medium px-2">
            Targeting workspace: <span className="text-slate-600">default-workspace</span>
          </p>
          <button
            onClick={handleAnalyze}
            disabled={status === 'loading' || !inputContent.trim()}
            className="group relative inline-flex items-center justify-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold overflow-hidden transition-all hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none disabled:opacity-70 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
          >
            {status === 'loading' ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Play className="w-5 h-5 fill-current" />
            )}
            <span>{status === 'loading' ? 'Running Inspection...' : 'Run AI Analysis'}</span>
          </button>
        </div>
      </div>

      {/* Results Display */}
      {(status === 'success' || status === 'error') && (
        <div className={`rounded-2xl border p-8 shadow-sm transition-all duration-500 ${
          status === 'error' ? 'bg-rose-50/50 border-rose-200' : 'bg-white border-slate-200'
        }`}>
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            {status === 'error' ? 'Analysis Failed' : 'AI Inspection Report'}
          </h2>
          <div className="prose prose-slate prose-indigo max-w-none prose-pre:bg-slate-900 prose-pre:border prose-pre:border-slate-700">
            <ReactMarkdown>{result}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}
