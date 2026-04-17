export type ActivityId = 1 | 2 | 3 | 4 | 5 | 6;

export interface Activity {
  id: ActivityId;
  name: string;
  icon: string;
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
}

export interface SensorReading {
  timestamp: number;
  ax: number;
  ay: number;
  az: number;
  gx: number;
  gy: number;
  gz: number;
}

export interface PipelineStage {
  id: 'edge' | 'fog' | 'cloud';
  label: string;
  sublabel: string;
  active: boolean;
  completed: boolean;
}

export interface Prediction {
  activityId: ActivityId;
  confidence: number;
  scores: Record<ActivityId, number>;
  timestamp: Date;
}
