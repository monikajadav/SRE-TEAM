import React from 'react';
import Skeleton from '../ui/Skeleton';
import { ShieldCheck, AlertCircle } from 'lucide-react';

export default function MissionLedger({ loading, reviews }) {
  if (loading) {
    return (
      <div className="bg-white/70 backdrop-blur-md w-full rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <Skeleton className="h-6 w-48 mb-1" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="p-0">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center justify-between p-4 border-b border-slate-100">
              <div className="flex items-center gap-4 w-1/2">
                <Skeleton className="h-5 w-full max-w-[200px]" />
              </div>
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/70 backdrop-blur-md w-full rounded-xl border border-slate-200 shadow-sm overflow-hidden auto-rows-max">
      <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-white/40">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Mission Ledger</h2>
          <p className="text-sm text-slate-500">Recent autonomous intelligence cycles and code reviews.</p>
        </div>
      </div>
      
      <div className="w-full overflow-x-auto">
        {reviews && reviews.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-slate-500 text-sm font-medium border-b border-slate-200">
                <th className="px-6 py-4">PR Title & ID</th>
                <th className="px-6 py-4">Repository</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Date Reviewed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reviews.map((review) => (
                <tr key={review.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="font-medium text-slate-900 group-hover:text-primary-600 transition-colors">
                        {review.pr_title || 'Unknown PR Title'}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {review.repository || 'unknown/repo'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                        review.status === 'passed' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60' 
                          : 'bg-rose-50 text-rose-700 border-rose-200/60'
                      }`}>
                        {review.status === 'passed' ? <ShieldCheck className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
                        {review.status ? review.status.toUpperCase() : 'UNKNOWN'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-sm text-slate-500">
                    {new Date(review.created_at).toLocaleDateString(undefined, {
                      month: 'short', day: 'numeric', year: 'numeric'
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 px-4 bg-slate-50/30">
            <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-4">
              <ShieldCheck className="h-6 w-6 text-slate-400" />
            </div>
            <h3 className="text-slate-900 font-medium text-lg mb-1">No reviews found</h3>
            <p className="text-slate-500 text-sm max-w-sm text-center">
              The AI hasn't processed any commits for this workspace yet. When it does, they'll appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
