import { CheckCircle2, Circle, Cpu, Server, Cloud, ArrowRight } from 'lucide-react';
import { PipelineStage } from '../types';

interface PipelineVisualizationProps {
  stages: PipelineStage[];
  processingLatency: number;
  isRunning: boolean;
}

const STAGE_ICONS = {
  edge: Cpu,
  fog: Server,
  cloud: Cloud,
};

const STAGE_COLORS = {
  edge: {
    active: 'border-cyan-400 bg-cyan-500/15 shadow-cyan-500/20',
    completed: 'border-emerald-400 bg-emerald-500/10',
    idle: 'border-slate-700 bg-slate-800/60',
    icon: 'text-cyan-400',
    label: 'text-cyan-400',
    glow: 'shadow-cyan-500/30',
  },
  fog: {
    active: 'border-blue-400 bg-blue-500/15 shadow-blue-500/20',
    completed: 'border-emerald-400 bg-emerald-500/10',
    idle: 'border-slate-700 bg-slate-800/60',
    icon: 'text-blue-400',
    label: 'text-blue-400',
    glow: 'shadow-blue-500/30',
  },
  cloud: {
    active: 'border-violet-400 bg-violet-500/15 shadow-violet-500/20',
    completed: 'border-emerald-400 bg-emerald-500/10',
    idle: 'border-slate-700 bg-slate-800/60',
    icon: 'text-violet-400',
    label: 'text-violet-400',
    glow: 'shadow-violet-500/30',
  },
};

const STAGE_DESCRIPTIONS = {
  edge: ['Feature extraction', 'Signal processing', 'ML inference'],
  fog: ['Data aggregation', 'Context enrichment', 'Filtering'],
  cloud: ['Persistent storage', 'Trend analysis', 'Model updates'],
};

export function PipelineVisualization({ stages, processingLatency, isRunning }: PipelineVisualizationProps) {
  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Edge → Fog → Cloud Pipeline</h2>
        {processingLatency > 0 && (
          <span className="text-xs text-slate-500 bg-slate-700/50 px-2.5 py-1 rounded-full">
            ~{processingLatency}ms latency
          </span>
        )}
      </div>

      <div className="flex items-stretch gap-2 sm:gap-3">
        {stages.map((stage, index) => {
          const colors = STAGE_COLORS[stage.id];
          const Icon = STAGE_ICONS[stage.id];
          const stateClass = stage.active ? colors.active : stage.completed ? colors.completed : colors.idle;
          const descriptions = STAGE_DESCRIPTIONS[stage.id];

          return (
            <div key={stage.id} className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
              <div
                className={`flex-1 min-w-0 border rounded-xl p-3 sm:p-4 transition-all duration-300 ${stateClass} ${
                  stage.active ? 'shadow-lg ' + colors.glow : ''
                }`}
              >
                <div className="flex items-center gap-2 mb-2 sm:mb-3">
                  <div className={`transition-colors duration-300 ${
                    stage.active ? colors.icon :
                    stage.completed ? 'text-emerald-400' :
                    'text-slate-600'
                  }`}>
                    {stage.completed && !stage.active ? (
                      <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
                    ) : stage.active ? (
                      <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${stage.active ? 'animate-pulse' : ''}`} />
                    ) : (
                      <Circle className="w-4 h-4 sm:w-5 sm:h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className={`text-xs sm:text-sm font-bold truncate transition-colors duration-300 ${
                      stage.active ? colors.label :
                      stage.completed ? 'text-emerald-400' :
                      'text-slate-500'
                    }`}>
                      {stage.label}
                    </p>
                    <p className="text-xs text-slate-500 truncate hidden sm:block">{stage.sublabel}</p>
                  </div>
                </div>

                <div className="hidden sm:flex flex-col gap-1">
                  {descriptions.map((desc, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <div className={`w-1 h-1 rounded-full flex-shrink-0 transition-colors duration-300 ${
                        stage.active ? colors.icon.replace('text-', 'bg-') :
                        stage.completed ? 'bg-emerald-400' : 'bg-slate-600'
                      }`} />
                      <span className="text-xs text-slate-500 truncate">{desc}</span>
                    </div>
                  ))}
                </div>

                {stage.active && (
                  <div className="mt-3 h-1 bg-slate-700/50 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full animate-[progress_0.6s_ease-in-out_infinite] ${
                        stage.id === 'edge' ? 'bg-cyan-400' :
                        stage.id === 'fog' ? 'bg-blue-400' : 'bg-violet-400'
                      }`}
                      style={{
                        animation: 'pulse 0.8s ease-in-out infinite',
                        width: '60%',
                      }}
                    />
                  </div>
                )}
              </div>

              {index < stages.length - 1 && (
                <ArrowRight className={`w-4 h-4 flex-shrink-0 transition-colors duration-300 ${
                  stages[index + 1].active || stages[index + 1].completed || stage.completed
                    ? 'text-slate-400'
                    : 'text-slate-700'
                }`} />
              )}
            </div>
          );
        })}
      </div>

      {!isRunning && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-700/20 border border-slate-700/30">
          <div className="w-2 h-2 rounded-full bg-slate-600" />
          <p className="text-xs text-slate-500">Pipeline idle — start simulation to activate data flow</p>
        </div>
      )}

      {isRunning && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Data Rate', value: '50 Hz', color: 'text-cyan-400' },
            { label: 'Features', value: '561', color: 'text-blue-400' },
            { label: 'Accuracy', value: '96.02%', color: 'text-emerald-400' },
          ].map(item => (
            <div key={item.label} className="text-center p-2.5 rounded-lg bg-slate-700/30">
              <p className={`text-base font-bold ${item.color}`}>{item.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
