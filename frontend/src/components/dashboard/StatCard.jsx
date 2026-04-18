import React from 'react';
import Skeleton from '../ui/Skeleton';

export default function StatCard({ loading, label, value, trend, Icon, iconColorClass, iconBgClass }) {
  if (loading) {
    return (
      <div className="bg-white/70 backdrop-blur-md rounded-xl border border-slate-200 p-5 shadow-sm min-h-[104px]">
        <div className="flex items-center gap-4">
          <Skeleton className="h-12 w-12 rounded-lg" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-6 w-16" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/70 backdrop-blur-md rounded-xl border border-slate-200 p-5 shadow-sm transition-all hover:bg-white hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-lg ${iconBgClass} ${iconColorClass}`}>
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">{label}</p>
            <div className="flex items-baseline gap-2">
              <p className="text-2xl font-bold text-slate-900">{value}</p>
              {trend && (
                <span className={`text-xs font-semibold ${trend.startsWith('+') ? 'text-emerald-500' : 'text-slate-400'}`}>
                  {trend}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
