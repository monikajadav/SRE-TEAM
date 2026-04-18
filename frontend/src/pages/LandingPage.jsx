import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, Zap, ShieldCheck, Database, ArrowRight } from 'lucide-react';
import logo from '../assets/logo.jpeg';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden flex flex-col font-sans selection:bg-primary-500/30">
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary-200 blur-[120px] opacity-40 mix-blend-multiply animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-200 blur-[150px] opacity-40 mix-blend-multiply animate-pulse"></div>
      
      {/* Header */}
      <header className="relative z-10 p-6 px-10 flex justify-between items-center backdrop-blur-md bg-white/30 border-b border-white/20 shadow-sm">
        <div className="flex items-center gap-3 text-slate-800 font-bold text-xl tracking-tight">
          <img src={logo} alt="Omni-SRE Logo" className="h-8 w-8 rounded-full border border-slate-200" />
          <span>Omni-SRE</span>
        </div>
        <Link 
          to="/auth"
          className="px-5 py-2 text-sm font-semibold bg-white/50 backdrop-blur-sm border border-slate-200 rounded-lg text-slate-700 hover:bg-white/80 hover:border-slate-300 transition-all shadow-sm"
        >
          Sign In
        </Link>
      </header>

      {/* Hero Section */}
      <main className="flex-1 relative z-10 flex flex-col justify-center items-center px-4 text-center py-20">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/40 border border-slate-200 backdrop-blur-md mb-8 text-xs text-slate-600 font-bold uppercase tracking-wider shadow-sm">
          <span className="flex h-2 w-2 rounded-full bg-primary-500"></span>
          Enterprise Intelligence Layer
        </div>
        
        <h1 className="text-6xl md:text-8xl font-extrabold text-slate-900 tracking-tighter max-w-5xl leading-[0.9] mb-8">
          Autonomous <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-500">AI SRE</span> Dashboard
        </h1>
        
        <p className="text-lg md:text-xl text-slate-600 max-w-2xl mb-12 font-medium leading-relaxed">
          Scale your reliability at the speed of thought. Catch bad code before it merges using vectorized AI memory and autonomous intelligence cycles.
        </p>

        <Link 
          to="/auth"
          className="group relative inline-flex items-center justify-center gap-3 px-10 py-5 bg-slate-900 text-white rounded-2xl font-bold text-lg overflow-hidden transition-all hover:scale-105 hover:shadow-2xl hover:shadow-primary-500/20 active:scale-95"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <span className="relative z-10">Get Started for Free</span>
          <ArrowRight className="relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </main>

      {/* Feature Section */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-20 px-6 w-full">
        <div className="bg-white/40 backdrop-blur-xl border border-white/50 rounded-3xl p-8 shadow-sm hover:shadow-md transition-all group">
          <div className="h-14 w-14 rounded-2xl bg-primary-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Zap className="text-primary-600 w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-3 tracking-tight">Rapid Remediation</h3>
          <p className="text-slate-600 text-sm leading-relaxed font-medium">AI immediately detects anti-patterns and suggests optimized fixes within your CI/CD pipelines.</p>
        </div>
        <div className="bg-white/40 backdrop-blur-xl border border-white/50 rounded-3xl p-8 shadow-sm hover:shadow-md transition-all group">
          <div className="h-14 w-14 rounded-2xl bg-indigo-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Activity className="text-indigo-600 w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-3 tracking-tight">Live Telemetry</h3>
          <p className="text-slate-600 text-sm leading-relaxed font-medium">Constant tracking of your codebase health with real-time autonomous intelligence sweeps.</p>
        </div>
        <div className="bg-white/40 backdrop-blur-xl border border-white/50 rounded-3xl p-8 shadow-sm hover:shadow-md transition-all group">
          <div className="h-14 w-14 rounded-2xl bg-emerald-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Database className="text-emerald-600 w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-3 tracking-tight">Vectorized Memory</h3>
          <p className="text-slate-600 text-sm leading-relaxed font-medium">Powered by pgvector, Omni-SRE learns from every incident to build an immutable history.</p>
        </div>
      </div>
    </div>
  );
}
