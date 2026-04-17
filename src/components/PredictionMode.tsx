import { useState, useCallback } from 'react';
import { Upload, Type, Loader2, CheckCircle2, AlertCircle, Clipboard, Trash2, Send, FlaskConical } from 'lucide-react';
import { ACTIVITIES } from '../constants/activities';
import { ActivityId } from '../types';

const API_BASE = 'http://127.0.0.1:5000';

interface PredictionResult {
  prediction: number;
  activity: {
    id: number;
    name: string;
    icon: string;
    description: string;
  };
}

export function PredictionMode() {
  const [sensorText, setSensorText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingSample, setLoadingSample] = useState(false);
  const [predictionHistory, setPredictionHistory] = useState<PredictionResult[]>([]);

  const predict = useCallback(async () => {
    if (!sensorText.trim()) {
      setError('Please enter or paste sensor data.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`${API_BASE}/api/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sensor_text: sensorText.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Prediction failed');
      }

      setResult(data);
      setPredictionHistory(prev => [data, ...prev].slice(0, 20));
    } catch (err: any) {
      setError(err.message || 'Failed to connect to the backend. Make sure Flask is running on port 5000.');
    } finally {
      setIsLoading(false);
    }
  }, [sensorText]);

  const loadSample = useCallback(async (index = 0) => {
    setLoadingSample(true);
    try {
      const res = await fetch(`${API_BASE}/api/sample`);
      const data = await res.json();
      if (data.samples && data.samples.length > index) {
        setSensorText(data.samples[index]);
        setError(null);
      }
    } catch {
      setError('Could not load sample data. Make sure Flask is running.');
    } finally {
      setLoadingSample(false);
    }
  }, []);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      // Take first line only
      const firstLine = text.trim().split('\n')[0];
      setSensorText(firstLine);
      setError(null);
    };
    reader.readAsText(file);
  }, []);

  const activityId = result ? result.prediction as ActivityId : null;
  const activityMeta = activityId ? ACTIVITIES[activityId] : null;

  return (
    <div className="space-y-5">
      {/* Input Section */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-violet-400" />
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
              Sensor Data Input
            </h2>
          </div>
          <span className="text-xs text-slate-600">561 features required</span>
        </div>

        {/* Text Area */}
        <div>
          <textarea
            value={sensorText}
            onChange={(e) => setSensorText(e.target.value)}
            placeholder="Paste 561 space-separated sensor values here...&#10;&#10;e.g. 0.2886 -0.0132 -0.0995 -0.9953 -0.9831 ..."
            className="w-full h-36 bg-slate-900/60 border border-slate-700/40 rounded-xl p-4 text-sm font-mono text-slate-300 placeholder-slate-600 resize-none focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2">
          {[0, 1, 2, 3, 4].map(i => (
            <button
              key={i}
              onClick={() => loadSample(i)}
              disabled={loadingSample}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700/40 hover:bg-slate-700/60 border border-slate-600/30 rounded-lg text-xs text-slate-400 hover:text-slate-300 transition-all disabled:opacity-50"
            >
              <Clipboard className="w-3 h-3" />
              Sample {i + 1}
            </button>
          ))}

          <label className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700/40 hover:bg-slate-700/60 border border-slate-600/30 rounded-lg text-xs text-slate-400 hover:text-slate-300 transition-all cursor-pointer">
            <Upload className="w-3 h-3" />
            Upload File
            <input
              type="file"
              accept=".txt,.csv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          {sensorText && (
            <button
              onClick={() => { setSensorText(''); setResult(null); setError(null); }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-lg text-xs text-rose-400 transition-all"
            >
              <Trash2 className="w-3 h-3" />
              Clear
            </button>
          )}
        </div>

        {/* Predict Button */}
        <button
          onClick={predict}
          disabled={isLoading || !sensorText.trim()}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Running Prediction...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Predict Activity
            </>
          )}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl">
          <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
          <p className="text-sm text-rose-300">{error}</p>
        </div>
      )}

      {/* Result */}
      {result && activityMeta && (
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 flex flex-col gap-5">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
              Prediction Result
            </h2>
          </div>

          <div className={`rounded-xl border p-6 ${activityMeta.bgColor} ${activityMeta.borderColor}`}>
            <div className="flex items-center gap-5">
              <div className="text-6xl leading-none select-none animate-bounce" style={{ animationDuration: '1.5s' }}>
                {activityMeta.icon}
              </div>
              <div className="flex-1">
                <div className={`text-3xl font-bold ${activityMeta.color}`}>{activityMeta.name}</div>
                <div className="text-sm text-slate-400 mt-1">{activityMeta.description}</div>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-xs text-slate-500 bg-slate-700/50 px-2.5 py-1 rounded-full">
                    Activity ID: {result.prediction}
                  </span>
                  <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                    ✓ Logistic Regression
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Pipeline Visualization */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Edge', sublabel: 'Feature Extract', icon: '🔲', color: 'border-cyan-500/30 bg-cyan-500/5' },
              { label: 'Fog', sublabel: 'Data Filter', icon: '🖥️', color: 'border-blue-500/30 bg-blue-500/5' },
              { label: 'Cloud', sublabel: 'Store Result', icon: '☁️', color: 'border-violet-500/30 bg-violet-500/5' },
            ].map(stage => (
              <div key={stage.label} className={`border rounded-lg p-3 text-center ${stage.color}`}>
                <div className="text-lg mb-1">{stage.icon}</div>
                <p className="text-xs font-semibold text-slate-400">{stage.label}</p>
                <p className="text-xs text-slate-600">{stage.sublabel}</p>
                <div className="mt-2 h-1 bg-emerald-400/60 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Prediction History */}
      {predictionHistory.length > 0 && (
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
              Prediction History
            </h2>
            <span className="text-xs text-slate-600">{predictionHistory.length} predictions</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
            {predictionHistory.map((pred, idx) => {
              const meta = ACTIVITIES[pred.prediction as ActivityId];
              return (
                <div
                  key={idx}
                  className={`border rounded-lg p-2.5 text-center ${meta?.bgColor || ''} ${meta?.borderColor || ''} transition-all hover:scale-105`}
                >
                  <div className="text-xl mb-1">{meta?.icon || '❓'}</div>
                  <p className={`text-xs font-semibold truncate ${meta?.color || 'text-slate-400'}`}>
                    {meta?.name || 'Unknown'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Backend Status Info */}
      <div className="bg-slate-800/30 border border-slate-700/30 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-semibold text-slate-500">Backend Connection</span>
        </div>
        <p className="text-xs text-slate-600">
          Predictions are made by the Flask ML backend at <span className="text-slate-400 font-mono">127.0.0.1:5000</span>.
          The model uses a Logistic Regression classifier trained on the UCI HAR Dataset (561 features, 7352 training samples).
        </p>
      </div>
    </div>
  );
}
