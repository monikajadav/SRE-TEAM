import React from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Sparkles } from 'lucide-react';
import logo from '../assets/logo.jpeg';

// Confetti background component
const ConfettiBackground = () => {
  const segments = [
    { color: 'bg-cyan-400', top: '10%', left: '15%', rotate: 'rotate-45' },
    { color: 'bg-orange-400', top: '25%', left: '80%', rotate: 'rotate-12' },
    { color: 'bg-magenta-500', top: '60%', left: '10%', rotate: 'rotate-90' },
    { color: 'bg-cyan-400', top: '85%', left: '20%', rotate: 'rotate-12' },
    { color: 'bg-orange-400', top: '75%', left: '70%', rotate: 'rotate-45' },
    { color: 'bg-magenta-500', top: '15%', left: '60%', rotate: 'rotate-12' },
    { color: 'bg-cyan-400', top: '45%', left: '85%', rotate: 'rotate-90' },
    { color: 'bg-orange-400', top: '40%', left: '5%', rotate: 'rotate-45' },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {segments.map((s, i) => (
        <div 
          key={i}
          className={`absolute w-8 h-1 ${s.color} ${s.rotate} opacity-30 rounded-full`}
          style={{ top: s.top, left: s.left }}
        />
      ))}
    </div>
  );
};

export default function LoginPage() {
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      // In a real scenario:
      // const { error } = await supabase.auth.signInWithOAuth({ provider: 'github' });
      // if (error) throw error;
      
      // For this build, we mock successful login and redirect to dashboard
      navigate('/dashboard');
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="relative min-h-screen bg-white flex flex-col items-center justify-center font-sans overflow-hidden">
      <ConfettiBackground />

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md p-10 mx-4 bg-white/70 backdrop-blur-lg rounded-[2.5rem] border border-white/20 shadow-[0_32px_64px_-15px_rgba(0,0,0,0.1)] text-center flex flex-col items-center gap-6 animate-in fade-in zoom-in-95 duration-700">
        
        {/* Brand Icon */}
        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-md border border-slate-100 overflow-hidden p-1">
          <img src={logo} alt="Omni-SRE Logo" className="w-full h-full rounded-full object-cover" />
        </div>

        {/* Product Info */}
        <div className="space-y-2">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Omni-SRE</h1>
          <p className="text-sm text-slate-500 font-medium leading-relaxed max-w-[240px] mx-auto">
            Engineering Intelligence. Reliability scaling at the speed of thought.
          </p>
        </div>

        {/* CTA Button */}
        <button 
          onClick={handleLogin}
          className="group w-full py-4 bg-gradient-to-r from-indigo-600 to-blue-500 text-white rounded-2xl font-bold flex items-center justify-center gap-3 shadow-[0_10px_20px_-5px_rgba(79,70,229,0.3)] hover:shadow-[0_15px_30px_-5px_rgba(79,70,229,0.4)] hover:brightness-110 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
        >
          <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
          </svg>
          <span className="text-lg">Connect GitHub</span>
        </button>

        {/* Secondary CTA */}
        <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase">
          <span>Institutional Grade</span>
          <Sparkles className="w-3 h-3 text-cyan-500" />
        </div>
      </div>

      {/* Footer */}
      <footer className="absolute bottom-8 text-[11px] font-bold text-slate-300 tracking-[0.15em] uppercase pointer-events-none">
        Omni-SRE Dashboard v2.0
      </footer>
    </div>
  );
}
