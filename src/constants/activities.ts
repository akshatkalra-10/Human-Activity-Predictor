import { Activity, ActivityId } from '../types';

export const ACTIVITIES: Record<ActivityId, Activity> = {
  1: {
    id: 1,
    name: 'Walking',
    icon: '🚶',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20',
    borderColor: 'border-blue-500/50',
    description: 'Regular walking on flat surface',
  },
  2: {
    id: 2,
    name: 'Walking Upstairs',
    icon: '🏃',
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/20',
    borderColor: 'border-emerald-500/50',
    description: 'Ascending staircase movement',
  },
  3: {
    id: 3,
    name: 'Walking Downstairs',
    icon: '⬇️',
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/20',
    borderColor: 'border-orange-500/50',
    description: 'Descending staircase movement',
  },
  4: {
    id: 4,
    name: 'Sitting',
    icon: '🪑',
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/20',
    borderColor: 'border-yellow-500/50',
    description: 'Seated stationary position',
  },
  5: {
    id: 5,
    name: 'Standing',
    icon: '🧍',
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-500/20',
    borderColor: 'border-cyan-500/50',
    description: 'Upright stationary position',
  },
  6: {
    id: 6,
    name: 'Lying',
    icon: '🛏️',
    color: 'text-rose-400',
    bgColor: 'bg-rose-500/20',
    borderColor: 'border-rose-500/50',
    description: 'Horizontal resting position',
  },
};

export const ACTIVITY_SEQUENCE: ActivityId[] = [5, 1, 2, 1, 3, 4, 6, 4, 5];
