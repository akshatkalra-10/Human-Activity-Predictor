import { Play, Square, RotateCcw, Zap } from 'lucide-react';

interface SimulationControlsProps {
  isRunning: boolean;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
}

export function SimulationControls({ isRunning, onStart, onStop, onReset }: SimulationControlsProps) {
  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Zap className="w-4 h-4 text-yellow-400" />
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Simulation Control</h2>
      </div>

      <div className="flex gap-3">
        {!isRunning ? (
          <button
            onClick={onStart}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-400/30 hover:-translate-y-0.5 active:translate-y-0"
          >
            <Play className="w-4 h-4 fill-current" />
            Start Simulation
          </button>
        ) : (
          <button
            onClick={onStop}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-rose-500/25 hover:shadow-rose-400/30 hover:-translate-y-0.5 active:translate-y-0"
          >
            <Square className="w-4 h-4 fill-current" />
            Stop
          </button>
        )}
        <button
          onClick={onReset}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold text-sm transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3 rounded-xl bg-slate-700/30 border border-slate-700/30">
        <p className="text-xs text-slate-500 leading-relaxed">
          {isRunning
            ? 'Simulation active — sensor readings stream at 10 Hz, predictions update every 3 seconds cycling through 9 activity states.'
            : 'Press Start to begin the live simulation. The system will stream sensor data through the Edge-Fog-Cloud pipeline and classify activities in real time.'}
        </p>
      </div>
    </div>
  );
}
