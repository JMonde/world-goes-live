export const ACTIVITY_COLORS = {
  high: '#ff4444',
  medium: '#ffaa00',
  low: '#44cc44',
} as const;

export const CONTENT_TYPES = [
  { value: 'live', label: 'Live', icon: 'Radio' },
  { value: 'video', label: 'Video', icon: 'Video' },
  { value: 'photo', label: 'Photo', icon: 'Image' },
  { value: 'text', label: 'Text', icon: 'FileText' },
] as const;

export const TIME_RANGES = [
  { value: '10m', label: '10 min' },
  { value: '1h', label: '1 hour' },
  { value: '24h', label: '24 hours' },
  { value: '7d', label: '7 days' },
] as const;

export const MAP_DEFAULTS = {
  center: { lat: 20, lng: 0 } as const,
  zoom: 2,
} as const;
