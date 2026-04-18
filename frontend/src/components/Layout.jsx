import React from 'react';
import { Outlet, NavLink, useParams } from 'react-router-dom';
import { LayoutDashboard, BrainCircuit, Database, LogOut, BookOpen } from 'lucide-react';
import logo from '../assets/logo.jpeg';

export default function Layout() {
  const { workspaceId } = useParams();

  const navItems = [
    { name: 'Dashboard', path: `/${workspaceId}/dashboard`, icon: LayoutDashboard },
    { name: 'Analysis Engine', path: `/${workspaceId}/analysis`, icon: BrainCircuit },
    { name: 'Memory Bank', path: `/${workspaceId}/memory`, icon: Database },
    { name: 'Intel & Manuals', path: `/${workspaceId}/intel`, icon: BookOpen },
  ];

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 flex flex-col bg-white/60 backdrop-blur-xl border-r border-slate-200 shadow-sm relative z-20">
        <div className="h-16 flex items-center px-6 border-b border-slate-200">
          <div className="flex items-center gap-3 text-slate-800 font-bold text-xl tracking-tight">
            <img src={logo} alt="Omni-SRE Logo" className="h-8 w-8 rounded-full border border-slate-200" />
            <span>Omni-SRE</span>
          </div>
        </div>
        
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50">
           <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Active Workspace</p>
           <p className="text-sm font-bold text-slate-800 truncate">{workspaceId}</p>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-50 text-primary-700 border border-primary-100 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 transparent border border-transparent'
                }`
              }
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200">
          <NavLink
            to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-all duration-200"
          >
            <LogOut className="h-5 w-5" />
            Sign Out
          </NavLink>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-auto bg-slate-50/50">
        <div className="p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
