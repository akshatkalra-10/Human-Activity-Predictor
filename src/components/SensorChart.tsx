import { useMemo } from 'react';
import { Activity as ActivityIcon } from 'lucide-react';
import { SensorReading, ActivityId } from '../types';
import { ACTIVITIES } from '../constants/activities';

interface SensorChartProps {
  sensorHistory: SensorReading[];
  currentActivityId: ActivityId;
}

interface MiniChartProps {
  data: number[];
  color: string;
  label: string;
  unit: string;
  min: number;
  max: number;
}

function MiniChart({ data, color, label, unit, min, max }: MiniChartProps) {
  const width = 300;
  const height = 60;
  const range = max - min || 1;

  const points = useMemo(() => {
    if (data.length < 2) return '';
    const step = width / (data.length - 1);
    return data
      .map((v, i) => {
        const x = i * step;
        const y = height - ((v - min) / range) * height;
        return `${x.toFixed(1)},${Math.max(0, Math.min(height, y)).toFixed(1)}`;
      })
      .join(' ');
  }, [data, min, max, range, width, height]);

  const currentVal = data.length > 0 ? data[data.length - 1] : 0;

  return (
    <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-700/40">
      <div className="flex items-center justify-between mb-2">
        <span className={`text-xs font-semibold ${color}`}>{label}</span>
        <span className={`text-xs font-mono ${color}`}>
          {currentVal.toFixed(2)} <span className="text-slate-500">{unit}</span>
        </span>
      </div>
      <div className="relative" style={{ height: `${height}px` }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={`grad-${label}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color.replace('text-', '')} stopOpacity="0.3" />
              <stop offset="100%" stopColor={color.replace('text-', '')} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {points && (
            <>
              <polyline
                points={`0,${height} ${points} ${width},${height}`}
                fill={`url(#grad-${label})`}
                stroke="none"
              />
              <polyline
                points={points}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={color}
              />
            </>
          )}
        </svg>
      </div>
    </div>
  );
}

const COLOR_MAP: Record<string, string> = {
  'ax': 'text-cyan-400',
  'ay': 'text-blue-400',
  'az': 'text-teal-400',
  'gx': 'text-rose-400',
  'gy': 'text-orange-400',
  'gz': 'text-yellow-400',
};

export function SensorChart({ sensorHistory, currentActivityId }: SensorChartProps) {
  const activity = ACTIVITIES[currentActivityId];

  const channels = useMemo(() => {
    const keys = ['ax', 'ay', 'az', 'gx', 'gy', 'gz'] as const;
    return keys.map(key => ({
      key,
      label: key.toUpperCase(),
      data: sensorHistory.map(r => r[key]),
      color: COLOR_MAP[key],
      unit: key.startsWith('a') ? 'm/s²' : 'rad/s',
      min: key.startsWith('a') ? -2 : -3,
      max: key.startsWith('a') ? 12 : 3,
    }));
  }, [sensorHistory]);

  const accelChannels = channels.filter(c => c.key.startsWith('a'));
  const gyroChannels = channels.filter(c => c.key.startsWith('g'));

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Live Sensor Data</h2>
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${activity.bgColor} ${activity.borderColor} ${activity.color}`}>
          <ActivityIcon className="w-3 h-3" />
          {activity.name}
        </div>
      </div>

      {sensorHistory.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 gap-3">
          <div className="w-12 h-12 rounded-full bg-slate-700/50 flex items-center justify-center">
            <ActivityIcon className="w-6 h-6 text-slate-600" />
          </div>
          <p className="text-slate-500 text-sm">Sensor data will appear here once simulation starts</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <div className="w-1.5 h-4 rounded-full bg-cyan-400" />
              <p className="text-xs font-semibold text-slate-400">Accelerometer</p>
              <span className="text-xs text-slate-600">m/s²</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {accelChannels.map(ch => (
                <MiniChart key={ch.key} data={ch.data} color={ch.color} label={ch.label} unit={ch.unit} min={ch.min} max={ch.max} />
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <div className="w-1.5 h-4 rounded-full bg-rose-400" />
              <p className="text-xs font-semibold text-slate-400">Gyroscope</p>
              <span className="text-xs text-slate-600">rad/s</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {gyroChannels.map(ch => (
                <MiniChart key={ch.key} data={ch.data} color={ch.color} label={ch.label} unit={ch.unit} min={ch.min} max={ch.max} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
