import React, { useState, useEffect } from 'react';
import { Bell, Plus, Trash2, Save, AlertTriangle, CheckCircle, X, Zap, Activity, Thermometer, Cpu } from 'lucide-react';
import { GPUMonitoringAPI, defaultAPIConfig, defaultInfluxDBConfig } from '../services/api';
import { ALERT_CONFIG, DEFAULT_THRESHOLDS, METRIC_INFO } from '../config/constants';
import { alertLogger } from '../utils/alertLogger';

interface Alert {
  id: string;
  metric: string;
  threshold: number;
  webhookUrl: string;
  enabled: boolean;
  lastTriggered?: number;
}

export function AlertConfiguration() {
  const [alerts, setAlerts] = useState<Alert[]>([
    { id: '1', metric: 'utilization_gpu', threshold: DEFAULT_THRESHOLDS.utilization_gpu, webhookUrl: '', enabled: true },
    { id: '2', metric: 'temperature_gpu', threshold: DEFAULT_THRESHOLDS.temperature_gpu, webhookUrl: '', enabled: true },
    { id: '3', metric: 'power_draw', threshold: DEFAULT_THRESHOLDS.power_draw, webhookUrl: '', enabled: false },
    { id: '4', metric: 'memory_used', threshold: DEFAULT_THRESHOLDS.memory_used, webhookUrl: '', enabled: false }
  ]);

  const [webhookBase, setWebhookBase] = useState(ALERT_CONFIG.WEBHOOK_BASE_URL);
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState('');
  const [popupType, setPopupType] = useState<'success' | 'error' | 'warning'>('success');

  useEffect(() => {
    const api = new GPUMonitoringAPI(defaultAPIConfig, defaultInfluxDBConfig);
    
    const checkAlerts = async () => {
      for (const alert of alerts.filter(a => a.enabled)) {
        try {
          const value = await api.fetchLatestMetric(alert.metric);
          if (value > alert.threshold) {
            await triggerAlert(alert, value);
          }
        } catch (error) {
          console.error('Alert check failed:', error);
        }
      }
    };

    const interval = setInterval(checkAlerts, ALERT_CONFIG.CHECK_INTERVAL);
    return () => clearInterval(interval);
  }, [alerts]);

  const triggerAlert = async (alert: Alert, value: number) => {
    const now = Date.now();
    
    if (alert.lastTriggered && (now - alert.lastTriggered) < ALERT_CONFIG.ALERT_COOLDOWN) {
      return;
    }
    
    const webhookUrl = alert.webhookUrl || `${webhookBase}${ALERT_CONFIG.WEBHOOK_ENDPOINT}`;
    const formattedTime = new Date(now).toISOString().replace('T', ' ').substring(0, 19);
    
    const getValueWithUnit = (metric: string, val: number) => {
      switch(metric) {
        case 'utilization_gpu': return `${val.toFixed(1)}%`;
        case 'temperature_gpu': return `${val.toFixed(1)}C`;
        case 'power_draw': return `${val.toFixed(0)}W`;
        case 'memory_used': return `${val.toFixed(0)}MB`;
        default: return val.toString();
      }
    };

    const metricNames: Record<string, string> = {
      'utilization_gpu': 'GPU Utilization',
      'temperature_gpu': 'GPU Temperature',
      'power_draw': 'Power Draw',
      'memory_used': 'Memory Usage'
    };

    const payload = {
      check: { name: 'GPU Monitor' },
      level: value > alert.threshold * 1.1 ? 'CRIT' : 'WARN',
      message: `${metricNames[alert.metric]} exceeded threshold`,
      value: getValueWithUnit(alert.metric, value),
      time: formattedTime
    };

    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      alertLogger.logAlert({
        timestamp: formattedTime,
        metric: alert.metric,
        metricName: metricNames[alert.metric],
        value: getValueWithUnit(alert.metric, value),
        threshold: alert.threshold,
        level: payload.level,
        message: payload.message
      });
      
      setAlerts(prev => prev.map(a => 
        a.id === alert.id ? { ...a, lastTriggered: now } : a
      ));
      
      showNotification(`Alert: ${metricNames[alert.metric]} is ${getValueWithUnit(alert.metric, value)}`, 'warning');
    } catch (error) {
      console.error('Webhook failed:', error);
    }
  };

  const showNotification = (message: string, type: 'success' | 'error' | 'warning') => {
    setPopupMessage(message);
    setPopupType(type);
    setShowPopup(true);
    setTimeout(() => setShowPopup(false), ALERT_CONFIG.NOTIFICATION_DURATION);
  };

  useEffect(() => {
    const savedAlerts = localStorage.getItem('gpu-alerts');
    const savedWebhook = localStorage.getItem('webhook-base');
    if (savedAlerts) setAlerts(JSON.parse(savedAlerts));
    if (savedWebhook) setWebhookBase(savedWebhook);
  }, []);

  const handleSave = () => {
    localStorage.setItem('gpu-alerts', JSON.stringify(alerts));
    localStorage.setItem('webhook-base', webhookBase);
    showNotification('Configuration saved!', 'success');
  };

  const handleToggle = (id: string) => {
    setAlerts(alerts.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a));
  };

  const handleThresholdChange = (id: string, value: number) => {
    setAlerts(alerts.map(a => a.id === id ? { ...a, threshold: value } : a));
  };

  const handleWebhookChange = (id: string, value: string) => {
    setAlerts(alerts.map(a => a.id === id ? { ...a, webhookUrl: value } : a));
  };

  const getMetricIcon = (metric: string) => {
    switch(metric) {
      case 'utilization_gpu': return <Activity className="w-5 h-5" />;
      case 'temperature_gpu': return <Thermometer className="w-5 h-5" />;
      case 'power_draw': return <Zap className="w-5 h-5" />;
      case 'memory_used': return <Cpu className="w-5 h-5" />;
      default: return <Bell className="w-5 h-5" />;
    }
  };

  const getMetricInfo = (metric: string) => {
    return METRIC_INFO[metric as keyof typeof METRIC_INFO];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-950 to-slate-900 text-white p-8">
      {showPopup && (
        <div className="fixed top-6 right-6 z-50" style={{ animation: 'slideIn 0.3s ease-out' }}>
          <div className={`flex items-center gap-4 px-6 py-4 rounded-xl shadow-2xl border-2 backdrop-blur-xl ${
            popupType === 'success' ? 'bg-green-600/90 border-green-400' :
            popupType === 'error' ? 'bg-red-600/90 border-red-400' :
            'bg-yellow-600/90 border-yellow-400'
          }`}>
            {popupType === 'success' ? <CheckCircle className="w-6 h-6" /> :
             popupType === 'error' ? <X className="w-6 h-6" /> :
             <AlertTriangle className="w-6 h-6" />}
            <span className="font-semibold text-base">{popupMessage}</span>
            <button onClick={() => setShowPopup(false)} className="ml-2 hover:bg-white/20 rounded-lg p-1 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-10">
          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl blur-xl opacity-50 animate-pulse"></div>
              <div className="relative w-20 h-20 bg-gradient-to-br from-orange-500 via-red-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-2xl">
                <Bell className="w-10 h-10 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-5xl font-black text-white mb-2 tracking-tight">Alert Configuration</h1>
              <p className="text-gray-400 text-base font-medium">Configure thresholds and webhook notifications for GPU monitoring</p>
            </div>
          </div>
          <button
            onClick={handleSave}
            className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl transition-all duration-300 shadow-2xl shadow-blue-500/30 hover:shadow-blue-500/50 border border-blue-400/50 font-bold text-base hover:scale-105 active:scale-95"
          >
            <Save className="w-5 h-5" />
            Save Configuration
          </button>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-5 mb-8 shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg">
              <Bell className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Webhook Configuration</h2>
              <p className="text-xs text-gray-400">Configure the endpoint for alert notifications</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">Base URL</label>
              <input
                type="url"
                value={webhookBase}
                onChange={(e) => setWebhookBase(e.target.value)}
                className="w-full bg-slate-800/70 border border-slate-600 rounded-lg px-3 py-2.5 text-white text-sm font-mono focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all placeholder:text-gray-500"
                placeholder="https://your-webhook.com"
              />
            </div>
            <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-3">
              <p className="text-xs text-gray-400 mb-1">Full Endpoint</p>
              <p className="text-sm text-cyan-400 font-mono break-all">{webhookBase}{ALERT_CONFIG.WEBHOOK_ENDPOINT}</p>
            </div>
            <div className="text-xs text-gray-500">Default: <span className="text-blue-400 font-mono">{ALERT_CONFIG.WEBHOOK_BASE_URL}</span></div>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Alert Rules</h2>
              <p className="text-sm text-gray-400">Configure threshold values for each metric</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {alerts.map(alert => {
            const info = getMetricInfo(alert.metric);
            return (
              <div
                key={alert.id}
                className={`bg-slate-900/50 backdrop-blur-xl border rounded-xl p-4 transition-all duration-300 shadow-lg hover:shadow-xl ${alert.enabled ? `${info.borderColor} border-opacity-60` : 'border-slate-700/50 opacity-70'}`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 ${info.bgColor} border ${info.borderColor} rounded-lg flex items-center justify-center ${info.textColor} shadow-md`}>
                    {getMetricIcon(alert.metric)}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-white">{info.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${alert.enabled ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`}></div>
                      <span>{alert.enabled ? 'Active' : 'Inactive'}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleToggle(alert.id)}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all duration-300 text-xs border hover:scale-105 active:scale-95 whitespace-nowrap ${alert.enabled ? 'bg-green-600 hover:bg-green-700 text-white border-green-500 shadow-md shadow-green-500/20' : 'bg-slate-700 hover:bg-slate-600 text-gray-300 border-slate-600'}`}
                  >
                    {alert.enabled ? 'On' : 'Off'}
                  </button>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">Threshold</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={alert.threshold}
                        onChange={(e) => handleThresholdChange(alert.id, Number(e.target.value))}
                        className="flex-1 bg-slate-800/70 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm font-bold focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all placeholder:text-gray-500"
                      />
                      <div className={`${info.bgColor} ${info.borderColor} border rounded-lg px-3 py-2 min-w-[50px] text-center`}>
                        <span className={`${info.textColor} font-bold text-xs`}>{info.unit}</span>
                      </div>
                    </div>
                    <div className="mt-1.5 text-xs text-gray-500">Rec: {info.recommended} {info.unit}</div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">Webhook URL</label>
                    <input
                      type="url"
                      value={alert.webhookUrl}
                      onChange={(e) => handleWebhookChange(alert.id, e.target.value)}
                      className="w-full bg-slate-800/70 border border-slate-600 rounded-lg px-3 py-2 text-white text-xs font-mono focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all placeholder:text-gray-500"
                      placeholder="Custom URL"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-4 shadow-lg">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-md">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-sm font-bold text-white">Webhook Format</h3>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-3 font-mono text-xs text-emerald-400 overflow-x-auto">
            <pre className="whitespace-pre-wrap break-words">{`POST ${webhookBase}${ALERT_CONFIG.WEBHOOK_ENDPOINT}

{
  "check": {"name": "GPU Monitor"},
  "level": "CRIT|WARN",
  "message": "Alert message",
  "value": "92C",
  "time": "2024-01-15 14:30:45"
}`}</pre>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
