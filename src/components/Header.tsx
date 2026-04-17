import { Activity, Cpu, Wifi } from 'lucide-react';

interface HeaderProps {
  isRunning: boolean;
  totalPredictions: number;
}

export function Header({ isRunning, totalPredictions }: HeaderProps) {
  return (
    <header className="relative border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/25">
                <Activity className="w-6 h-6 text-white" />
              </div>
              {isRunning && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-900 animate-pulse" />
              )}
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                TinyML HAR System
              </h1>
              <p className="text-sm text-slate-400">Human Activity Recognition · Edge-Fog-Cloud</p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-6">
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/60 border border-slate-700/50">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span className="text-sm text-slate-300 font-medium">Logistic Regression</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/60 border border-slate-700/50">
              <Wifi className="w-4 h-4 text-blue-400" />
              <span className="text-sm text-slate-300">
                <span className="font-bold text-white">{totalPredictions}</span>
                <span className="text-slate-400 ml-1">predictions</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
              <span className={`text-sm font-medium ${isRunning ? 'text-emerald-400' : 'text-slate-500'}`}>
                {isRunning ? 'Live' : 'Idle'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
