import { BarChart3 } from 'lucide-react';
import { ActivityId } from '../types';
import { ACTIVITIES } from '../constants/activities';

interface ActivityStatsProps {
  activityCounts: Record<ActivityId, number>;
  totalPredictions: number;
}

export function ActivityStats({ activityCounts, totalPredictions }: ActivityStatsProps) {
  const sorted = (Object.entries(activityCounts) as [string, number][])
    .map(([id, count]) => ({ id: Number(id) as ActivityId, count }))
    .sort((a, b) => b.count - a.count);

  const maxCount = Math.max(...Object.values(activityCounts), 1);

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-blue-400" />
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Activity Distribution</h2>
        </div>
        {totalPredictions > 0 && (
          <span className="text-xs text-slate-500">{totalPredictions} total</span>
        )}
      </div>

      {totalPredictions === 0 ? (
        <div className="py-6 flex items-center justify-center">
          <p className="text-slate-600 text-sm">No predictions yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map(({ id, count }) => {
            const activity = ACTIVITIES[id];
            const pct = totalPredictions > 0 ? Math.round((count / totalPredictions) * 100) : 0;
            const barPct = maxCount > 0 ? (count / maxCount) * 100 : 0;
            return (
              <div key={id} className="flex items-center gap-3">
                <span className="text-lg w-6 text-center flex-shrink-0 leading-none">{activity.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-slate-300 truncate">{activity.name}</span>
                    <div className="flex items-center gap-2 ml-2 flex-shrink-0">
                      <span className="text-xs text-slate-500">{count}x</span>
                      <span className={`text-xs font-bold ${activity.color}`}>{pct}%</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-slate-700/50 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        id === 1 ? 'bg-blue-400' :
                        id === 2 ? 'bg-emerald-400' :
                        id === 3 ? 'bg-orange-400' :
                        id === 4 ? 'bg-yellow-400' :
                        id === 5 ? 'bg-cyan-400' : 'bg-rose-400'
                      }`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
