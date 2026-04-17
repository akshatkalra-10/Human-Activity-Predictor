import { useState, useEffect, useRef, useCallback } from 'react';
import { ActivityId, Prediction, SensorReading, PipelineStage } from '../types';
import { ACTIVITY_SEQUENCE } from '../constants/activities';

const SENSOR_PROFILES: Record<ActivityId, { ax: number; ay: number; az: number; gx: number; gy: number; gz: number; noise: number }> = {
  1: { ax: 0.3, ay: 9.4, az: 0.5, gx: 0.8, gy: 0.2, gz: 0.4, noise: 1.2 },
  2: { ax: 0.4, ay: 9.6, az: 0.8, gx: 1.2, gy: 0.5, gz: 0.6, noise: 1.5 },
  3: { ax: 0.5, ay: 9.2, az: 0.7, gx: 1.0, gy: 0.4, gz: 0.5, noise: 1.4 },
  4: { ax: 0.05, ay: 9.8, az: 0.1, gx: 0.05, gy: 0.02, gz: 0.03, noise: 0.15 },
  5: { ax: 0.02, ay: 9.81, az: 0.05, gx: 0.02, gy: 0.01, gz: 0.02, noise: 0.08 },
  6: { ax: 9.7, ay: 0.1, az: 0.3, gx: 0.01, gy: 0.01, gz: 0.01, noise: 0.06 },
};

function generateScores(activityId: ActivityId): Record<ActivityId, number> {
  const base: Record<ActivityId, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  const mainScore = 0.72 + Math.random() * 0.22;
  base[activityId] = mainScore;
  let remaining = 1 - mainScore;
  const otherIds = ([1, 2, 3, 4, 5, 6] as ActivityId[]).filter(id => id !== activityId);
  for (let i = 0; i < otherIds.length - 1; i++) {
    const share = Math.random() * remaining * 0.6;
    base[otherIds[i]] = share;
    remaining -= share;
  }
  base[otherIds[otherIds.length - 1]] = remaining;
  return base;
}

function generateSensorReading(activityId: ActivityId, t: number): SensorReading {
  const p = SENSOR_PROFILES[activityId];
  const n = p.noise;
  const freq = activityId <= 3 ? 2 : 0.1;
  return {
    timestamp: t,
    ax: p.ax + Math.sin(t * freq * Math.PI) * n * 0.8 + (Math.random() - 0.5) * n,
    ay: p.ay + Math.sin(t * freq * Math.PI * 1.3) * n * 0.6 + (Math.random() - 0.5) * n * 0.4,
    az: p.az + Math.cos(t * freq * Math.PI * 0.9) * n * 0.5 + (Math.random() - 0.5) * n * 0.3,
    gx: p.gx + Math.sin(t * freq * Math.PI * 1.1) * n * 0.4 + (Math.random() - 0.5) * n * 0.3,
    gy: p.gy + Math.cos(t * freq * Math.PI * 0.8) * n * 0.3 + (Math.random() - 0.5) * n * 0.2,
    gz: p.gz + Math.sin(t * freq * Math.PI * 1.5) * n * 0.3 + (Math.random() - 0.5) * n * 0.2,
  };
}

const INITIAL_STAGES: PipelineStage[] = [
  { id: 'edge', label: 'Edge Device', sublabel: 'Wearable Sensor', active: false, completed: false },
  { id: 'fog', label: 'Fog Layer', sublabel: 'Local Gateway', active: false, completed: false },
  { id: 'cloud', label: 'Cloud', sublabel: 'Storage & Analytics', active: false, completed: false },
];

export function useSimulation() {
  const [isRunning, setIsRunning] = useState(false);
  const [currentActivityId, setCurrentActivityId] = useState<ActivityId>(5);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [sensorHistory, setSensorHistory] = useState<SensorReading[]>([]);
  const [pipelineStages, setPipelineStages] = useState<PipelineStage[]>(INITIAL_STAGES);
  const [totalPredictions, setTotalPredictions] = useState(0);
  const [activityCounts, setActivityCounts] = useState<Record<ActivityId, number>>({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 });
  const [processingLatency, setProcessingLatency] = useState(0);

  const seqIndexRef = useRef(0);
  const tickRef = useRef(0);
  const sensorTickRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pipelineTimeoutRefs = useRef<ReturnType<typeof setTimeout>[]>([]);

  const runPipeline = useCallback((actId: ActivityId) => {
    const start = Date.now();
    pipelineTimeoutRefs.current.forEach(clearTimeout);
    pipelineTimeoutRefs.current = [];

    setPipelineStages(stages => stages.map(s => ({ ...s, active: false, completed: false })));

    const t1 = setTimeout(() => {
      setPipelineStages(stages => stages.map(s => s.id === 'edge' ? { ...s, active: true } : s));
    }, 100);

    const t2 = setTimeout(() => {
      setPipelineStages(stages => stages.map(s =>
        s.id === 'edge' ? { ...s, active: false, completed: true } :
        s.id === 'fog' ? { ...s, active: true } : s
      ));
    }, 700);

    const t3 = setTimeout(() => {
      setPipelineStages(stages => stages.map(s =>
        s.id === 'fog' ? { ...s, active: false, completed: true } :
        s.id === 'cloud' ? { ...s, active: true } : s
      ));
    }, 1300);

    const t4 = setTimeout(() => {
      const latency = Date.now() - start;
      setProcessingLatency(latency);
      setPipelineStages(stages => stages.map(s =>
        s.id === 'cloud' ? { ...s, active: false, completed: true } : s
      ));
      const scores = generateScores(actId);
      setPrediction({ activityId: actId, confidence: scores[actId], scores, timestamp: new Date() });
      setTotalPredictions(n => n + 1);
      setActivityCounts(counts => ({ ...counts, [actId]: (counts[actId] || 0) + 1 }));
    }, 1900);

    pipelineTimeoutRefs.current = [t1, t2, t3, t4];
  }, []);

  const tick = useCallback(() => {
    sensorTickRef.current += 0.1;
    const actId = currentActivityId;
    const reading = generateSensorReading(actId, sensorTickRef.current);
    setSensorHistory(prev => {
      const next = [...prev, reading];
      return next.length > 80 ? next.slice(next.length - 80) : next;
    });

    tickRef.current += 1;
    if (tickRef.current >= 30) {
      tickRef.current = 0;
      seqIndexRef.current = (seqIndexRef.current + 1) % ACTIVITY_SEQUENCE.length;
      const nextActivity = ACTIVITY_SEQUENCE[seqIndexRef.current];
      setCurrentActivityId(nextActivity);
      runPipeline(nextActivity);
    }
  }, [currentActivityId, runPipeline]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(tick, 100);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, tick]);

  const start = useCallback(() => {
    setIsRunning(true);
    runPipeline(currentActivityId);
  }, [currentActivityId, runPipeline]);

  const stop = useCallback(() => {
    setIsRunning(false);
    pipelineTimeoutRefs.current.forEach(clearTimeout);
    setPipelineStages(INITIAL_STAGES);
  }, []);

  const reset = useCallback(() => {
    stop();
    setCurrentActivityId(5);
    setPrediction(null);
    setSensorHistory([]);
    setTotalPredictions(0);
    setActivityCounts({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 });
    setProcessingLatency(0);
    seqIndexRef.current = 0;
    tickRef.current = 0;
    sensorTickRef.current = 0;
  }, [stop]);

  return {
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
  };
}
