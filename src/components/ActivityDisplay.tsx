import { useEffect, useState } from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import { ActivityId, Prediction } from '../types';
import { ACTIVITIES } from '../constants/activities';

interface ActivityDisplayProps {
  currentActivityId: ActivityId;
  prediction: Prediction | null;
  isRunning: boolean;
}

export function ActivityDisplay({ currentActivityId, prediction, isRunning }: ActivityDisplayProps) {
  const [visible, setVisible] = useState(true);
  const [prevId, setPrevId] = useState(currentActivityId);
  const activity = ACTIVITIES[currentActivityId];

  useEffect(() => {
    if (prevId !== currentActivityId) {
      setVisible(false);
      const t = setTimeout(() => {
        setPrevId(currentActivityId);
        setVisible(true);
      }, 200);
      return () => clearTimeout(t);
    }
  }, [currentActivityId, prevId]);

  const confidencePct = prediction ? Math.round(prediction.confidence * 100) : null;

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Current Activity</h2>
        {prediction && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Clock className="w-3 h-3" />
            {prediction.timestamp.toLocaleTimeString()}
          </div>
        )}
      </div>

      <div
        className={`transition-all duration-200 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}
      >
        <div className={`rounded-xl border p-5 ${activity.bgColor} ${activity.borderColor}`}>
          <div className="flex items-center gap-4">
            <div className={`text-5xl leading-none select-none ${isRunning ? 'animate-bounce' : ''}`}
              style={isRunning ? { animationDuration: '1.2s' } : {}}>
              {activity.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className={`text-2xl font-bold ${activity.color}`}>{activity.name}</div>
              <div className="text-sm text-slate-400 mt-0.5">{activity.description}</div>
              {confidencePct !== null && (
                <div className="mt-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      Confidence
                    </span>
                    <span className={`text-sm font-bold ${activity.color}`}>{confidencePct}%</span>
                  </div>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        confidencePct >= 85 ? 'bg-emerald-400' :
                        confidencePct >= 70 ? 'bg-cyan-400' : 'bg-yellow-400'
                      }`}
                      style={{ width: `${confidencePct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {prediction && (
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Score Breakdown</p>
          <div className="grid grid-cols-2 gap-2">
            {(Object.entries(prediction.scores) as [string, number][])
              .sort(([, a], [, b]) => b - a)
              .map(([idStr, score]) => {
                const id = Number(idStr) as ActivityId;
                const act = ACTIVITIES[id];
                const pct = Math.round(score * 100);
                const isMain = id === prediction.activityId;
                return (
                  <div
                    key={id}
                    className={`flex items-center gap-2 p-2 rounded-lg ${isMain ? act.bgColor + ' ' + act.borderColor + ' border' : 'bg-slate-700/30'}`}
                  >
                    <span className="text-base leading-none">{act.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-medium truncate ${isMain ? act.color : 'text-slate-400'}`}>
                          {act.name}
                        </span>
                        <span className={`text-xs font-bold ml-1 ${isMain ? act.color : 'text-slate-500'}`}>
                          {pct}%
                        </span>
                      </div>
                      <div className="h-1 mt-1 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${isMain ? 'bg-current opacity-80' : 'bg-slate-500'}`}
                          style={{ width: `${pct}%`, color: isMain ? undefined : undefined }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {!isRunning && !prediction && (
        <div className="flex-1 flex items-center justify-center py-4">
          <p className="text-slate-500 text-sm">Start simulation to see predictions</p>
        </div>
      )}
    </div>
  );
}
