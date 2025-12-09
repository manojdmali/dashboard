// Alert Configuration Constants
export const ALERT_CONFIG = {
  WEBHOOK_BASE_URL: import.meta.env.VITE_WEBHOOK_BASE_URL || 'https://your-webhook.com',
  WEBHOOK_ENDPOINT: '/email_alert_v8.php',
  CHECK_INTERVAL: 15000,
  NOTIFICATION_DURATION: 5000,
  ALERT_COOLDOWN: 300000, // 5 minutes cooldown between same alert triggers
};

export const DEFAULT_THRESHOLDS = {
  utilization_gpu: 90,
  temperature_gpu: 85,
  power_draw: 400,
  memory_used: 35000,
};

export const ALERT_LEVELS = {
  CRITICAL: 'CRIT',
  WARNING: 'WARN',
  INFO: 'INFO',
} as const;

export const METRIC_INFO = {
  utilization_gpu: {
    name: 'GPU Utilization',
    unit: '%',
    bgColor: 'bg-cyan-500/20',
    borderColor: 'border-cyan-500',
    textColor: 'text-cyan-400',
    recommended: 90,
  },
  temperature_gpu: {
    name: 'GPU Temperature',
    unit: '°C',
    bgColor: 'bg-orange-500/20',
    borderColor: 'border-orange-500',
    textColor: 'text-orange-400',
    recommended: 85,
  },
  power_draw: {
    name: 'Power Draw',
    unit: 'W',
    bgColor: 'bg-yellow-500/20',
    borderColor: 'border-yellow-500',
    textColor: 'text-yellow-400',
    recommended: 400,
  },
  memory_used: {
    name: 'Memory Usage',
    unit: 'MB',
    bgColor: 'bg-purple-500/20',
    borderColor: 'border-purple-500',
    textColor: 'text-purple-400',
    recommended: 35000,
  },
} as const;
