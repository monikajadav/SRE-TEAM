import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Save, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function MemoryBank() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    bad_code: ''
  });
  const [status, setStatus] = useState('idle'); // idle | loading | success | error

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.bad_code) return;

    try {
      setStatus('loading');
      
      const { error } = await supabase
        .from('incidents')
        .insert([
          { 
            title: formData.title, 
            description: formData.description, 
            bad_code: formData.bad_code,
            workspace_id: 'default-workspace' // Mocking workspace for phase 1
          }
        ]);

      if (error) throw error;
      
      setStatus('success');
      setFormData({ title: '', description: '', bad_code: '' });
      
      // Reset success status after 3 seconds
      setTimeout(() => setStatus('idle'), 3000);
    } catch (err) {
      console.error('Error logging incident:', err);
      setStatus('error');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Memory Bank</h1>
        <p className="text-slate-500 mt-2 text-lg">Manually log engineering incidents and bad code anti-patterns into the AI's vectorized memory.</p>
      </header>

      {status === 'success' && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center gap-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <p className="font-medium text-sm">Incident logged successfully. The AI has encoded this into memory.</p>
        </div>
      )}

      {status === 'error' && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-rose-600" />
          <p className="font-medium text-sm">Error logging incident. Please try again later.</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white/70 backdrop-blur-md rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-semibold text-slate-700 mb-2">Incident Title</label>
          <input
            id="title"
            name="title"
            type="text"
            required
            placeholder="e.g., Unhandled Null Exception in Auth Flow"
            value={formData.title}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 bg-white/50 transition-all font-medium text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-semibold text-slate-700 mb-2">Incident Description</label>
          <textarea
            id="description"
            name="description"
            required
            rows={3}
            placeholder="Describe what went wrong and how it impacts the system..."
            value={formData.description}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 bg-white/50 transition-all text-sm text-slate-700"
          />
        </div>

        <div>
          <label htmlFor="bad_code" className="block text-sm font-semibold text-slate-700 mb-2">"Bad Code" Snippet / Anti-Pattern</label>
          <textarea
            id="bad_code"
            name="bad_code"
            required
            rows={8}
            placeholder="Paste the problematic code block here..."
            value={formData.bad_code}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg border border-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-slate-900 text-slate-200 font-mono text-sm shadow-inner transition-all selection:bg-primary-500/30"
          />
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={status === 'loading'}
            className="group relative inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold overflow-hidden transition-all hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:outline-none disabled:opacity-70 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
          >
            {status === 'loading' ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            <span>{status === 'loading' ? 'Encoding Memory...' : 'Log Incident to Memory'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
