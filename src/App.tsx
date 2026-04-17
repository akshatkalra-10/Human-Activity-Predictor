import { useState } from 'react';
import { useSimulation } from './hooks/useSimulation';
import { Header } from './components/Header';
import { ActivityDisplay } from './components/ActivityDisplay';
import { PipelineVisualization } from './components/PipelineVisualization';
import { SensorChart } from './components/SensorChart';
import { SimulationControls } from './components/SimulationControls';
import { ActivityStats } from './components/ActivityStats';
import { ModelInfo } from './components/ModelInfo';
import { PredictionMode } from './components/PredictionMode';
import { Activity, FlaskConical } from 'lucide-react';

type AppMode = 'simulation' | 'prediction';

function App() {
  const [mode, setMode] = useState<AppMode>('simulation');

  const {
    isRunning,
    currentActivityId,
    prediction,
    sensorHistory,
    pipelineStages,
    totalPredictions,
    activityCounts,
    processingLatency,
    start,
    stop,
    reset,
  } = useSimulation();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            mode === 'simulation'
              ? 'radial-gradient(ellipse 80% 50% at 20% 10%, rgba(6,182,212,0.06) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(59,130,246,0.05) 0%, transparent 60%)'
              : 'radial-gradient(ellipse 80% 50% at 20% 10%, rgba(139,92,246,0.06) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(99,102,241,0.05) 0%, transparent 60%)',
        }}
      />

      <Header isRunning={mode === 'simulation' && isRunning} totalPredictions={totalPredictions} />

      {/* Mode Tabs */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-4">
        <div className="flex items-center bg-slate-800/60 border border-slate-700/50 rounded-2xl p-1.5 max-w-md">
          <button
            onClick={() => setMode('simulation')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-300 ${
              mode === 'simulation'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-700/40'
            }`}
          >
            <Activity className="w-4 h-4" />
            Simulation
          </button>
          <button
            onClick={() => setMode('prediction')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-300 ${
              mode === 'prediction'
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/20'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-700/40'
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            Prediction
          </button>
        </div>
      </div>

      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-5">
        {mode === 'simulation' ? (
          <>
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
              <div className="xl:col-span-2 space-y-5">
                <PipelineVisualization
                  stages={pipelineStages}
                  processingLatency={processingLatency}
                  isRunning={isRunning}
                />
                <SensorChart sensorHistory={sensorHistory} currentActivityId={currentActivityId} />
              </div>

              <div className="space-y-5">
                <SimulationControls
                  isRunning={isRunning}
                  onStart={start}
                  onStop={stop}
                  onReset={reset}
                />
                <ActivityDisplay
                  currentActivityId={currentActivityId}
                  prediction={prediction}
                  isRunning={isRunning}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <ActivityStats activityCounts={activityCounts} totalPredictions={totalPredictions} />
              <ModelInfo />
            </div>
          </>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
            <div className="xl:col-span-2">
              <PredictionMode />
            </div>
            <div className="space-y-5">
              <ModelInfo />
              {/* Quick guide */}
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 flex flex-col gap-4">
                <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                  How to Use
                </h2>
                <div className="space-y-3">
                  {[
                    { step: '1', text: 'Click a Sample button to load test data, or paste your own 561 sensor values' },
                    { step: '2', text: 'Click "Predict Activity" to send data to the ML model' },
                    { step: '3', text: 'View the predicted activity from the Edge→Fog→Cloud pipeline' },
                  ].map(item => (
                    <div key={item.step} className="flex gap-3">
                      <div className="w-6 h-6 rounded-full bg-violet-500/20 border border-violet-500/30 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-violet-400">{item.step}</span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed pt-0.5">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
