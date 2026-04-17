import { Brain, Database, Shield, Layers } from 'lucide-react';

export function ModelInfo() {
  const specs = [
    { icon: Brain, label: 'Algorithm', value: 'Logistic Regression', color: 'text-cyan-400' },
    { icon: Database, label: 'Training Samples', value: '7,352', color: 'text-blue-400' },
    { icon: Layers, label: 'Feature Vector', value: '561 dimensions', color: 'text-teal-400' },
    { icon: Shield, label: 'Test Accuracy', value: '96.02%', color: 'text-emerald-400' },
  ];

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 flex flex-col gap-5">
      <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Model Specifications</h2>

      <div className="grid grid-cols-2 gap-3">
        {specs.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="p-3 rounded-xl bg-slate-700/30 border border-slate-700/30">
            <div className="flex items-center gap-2 mb-1.5">
              <Icon className={`w-3.5 h-3.5 ${color}`} />
              <span className="text-xs text-slate-500">{label}</span>
            </div>
            <p className={`text-sm font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="p-3.5 rounded-xl bg-gradient-to-br from-slate-700/30 to-slate-800/30 border border-slate-700/30">
        <p className="text-xs font-semibold text-slate-400 mb-2">UCI HAR Dataset</p>
        <p className="text-xs text-slate-500 leading-relaxed">
          Sensor signals captured from a Samsung Galaxy S II worn on the waist.
          561 time/frequency domain features from accelerometer and gyroscope at 50 Hz.
        </p>
      </div>
    </div>
  );
}
