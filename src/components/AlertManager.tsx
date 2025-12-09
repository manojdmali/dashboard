import React, { useState, useEffect } from 'react';
import { Bell, Plus, Trash2, Edit3, Save, X, AlertTriangle, CheckCircle, Clock, Mail, Webhook, Play, Pause } from 'lucide-react';
import { GPUMonitoringAPI, defaultAPIConfig, defaultInfluxDBConfig } from '../services/api';

interface AlertRule {
  id: string;
  name: string;
  metric: string;
  condition: 'above' | 'below' | 'equal' | 'not_equal';
  threshold: number;
  duration: string;
  severity: 'info' | 'warning' | 'critical';
  webhookUrl: string;
  emailTo: string;
  enabled: boolean;
  lastTriggered?: string;
  status: 'ok' | 'alerting' | 'pending';
}

export function AlertManager() {
  const [alerts, setAlerts] = useState<AlertRule[]>([
    {
      id: '1',
      name: 'High GPU Utilization',
      metric: 'utilization_gpu',
      condition: 'above',
      threshold: 90,
      duration: '5m',
      severity: 'warning',
      webhookUrl: 'https://your-webhook.com/api/alert',
      emailTo: 'admin@example.com',
      enabled: true,
      status: 'ok'
    },
    {
      id: '2',
      name: 'Critical GPU Temperature',
      metric: 'temperature_gpu',
      condition: 'above',
      threshold: 85,
      duration: '2m',
      severity: 'critical',
      webhookUrl: 'https://your-webhook.com/api/alert',
      emailTo: 'admin@example.com',
      enabled: true,
      status: 'ok'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAlert, setEditingAlert] = useState<AlertRule | null>(null);
  const [newAlert, setNewAlert] = useState<Partial<AlertRule>>({
    name: '',
    metric: 'utilization_gpu',
    condition: 'above',
    threshold: 80,
    duration: '5m',
    severity: 'warning',
    webhookUrl: 'https://your-webhook.com/email_alert_v8.php',
    emailTo: '',
    enabled: true,
    status: 'ok'
  });

  // Monitor alerts
  useEffect(() => {
    const api = new GPUMonitoringAPI(defaultAPIConfig, defaultInfluxDBConfig);
    
    const checkAlerts = async () => {
      for (const alert of alerts) {
        if (!alert.enabled) continue;

        try {
          const value = await api.fetchLatestMetric(alert.metric);
          let shouldTrigger = false;

          switch (alert.condition) {
            case 'above':
              shouldTrigger = value > alert.threshold;
              break;
            case 'below':
              shouldTrigger = value < alert.threshold;
              break;
            case 'equal':
              shouldTrigger = value === alert.threshold;
              break;
            case 'not_equal':
              shouldTrigger = value !== alert.threshold;
              break;
          }

          if (shouldTrigger && alert.status !== 'alerting') {
            // Trigger webhook
            if (alert.webhookUrl) {
              const now = new Date();
              const formattedTime = now.toISOString().replace('T', ' ').substring(0, 19);
              
              // Map severity to level
              const levelMap = {
                'critical': 'CRIT',
                'warning': 'WARN',
                'info': 'INFO'
              };
              
              // Format value with unit
              const getValueWithUnit = (metric: string, val: number) => {
                switch(metric) {
                  case 'utilization_gpu': return `${val.toFixed(1)}%`;
                  case 'temperature_gpu': return `${val.toFixed(1)}C`;
                  case 'power_draw': return `${val.toFixed(0)}W`;
                  case 'memory_used': return `${val.toFixed(0)}MB`;
                  default: return val.toString();
                }
              };
              
              // Create message
              const metricName = alert.metric.replace('_', ' ').replace('gpu', 'GPU');
              const message = `${metricName} ${alert.condition} threshold: ${getValueWithUnit(alert.metric, value)} (threshold: ${alert.threshold})`;
              
              await fetch(alert.webhookUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  check: {
                    name: alert.name || 'GPU Monitor'
                  },
                  level: levelMap[alert.severity] || 'WARN',
                  message: message,
                  value: getValueWithUnit(alert.metric, value),
                  time: formattedTime
                })
              });
            }

            // Update alert status
            setAlerts(prev => prev.map(a => 
              a.id === alert.id 
                ? { ...a, status: 'alerting', lastTriggered: new Date().toISOString() }
                : a
            ));
          } else if (!shouldTrigger && alert.status === 'alerting') {
            setAlerts(prev => prev.map(a => 
              a.id === alert.id ? { ...a, status: 'ok' } : a
            ));
          }
        } catch (error) {
          console.error('Alert check failed:', error);
        }
      }
    };

    const interval = setInterval(checkAlerts, 10000); // Check every 10 seconds
    return () => clearInterval(interval);
  }, [alerts]);

  const handleAddAlert = () => {
    const alert: AlertRule = {
      ...newAlert as AlertRule,
      id: Date.now().toString()
    };
    setAlerts([...alerts, alert]);
    setShowAddModal(false);
    setNewAlert({
      name: '',
      metric: 'utilization_gpu',
      condition: 'above',
      threshold: 80,
      duration: '5m',
      severity: 'warning',
      webhookUrl: '',
      emailTo: '',
      enabled: true,
      status: 'ok'
    });
  };

  const handleUpdateAlert = () => {
    if (!editingAlert) return;
    setAlerts(alerts.map(a => a.id === editingAlert.id ? editingAlert : a));
    setEditingAlert(null);
  };

  const handleDeleteAlert = (id: string) => {
    setAlerts(alerts.filter(a => a.id !== id));
  };

  const handleToggleAlert = (id: string) => {
    setAlerts(alerts.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a));
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-400 bg-red-500/10 border-red-500/30';
      case 'warning': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
      case 'info': return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
      default: return 'text-gray-400 bg-gray-500/10 border-gray-500/30';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'alerting': return 'text-red-400 bg-red-500/20';
      case 'pending': return 'text-yellow-400 bg-yellow-500/20';
      case 'ok': return 'text-green-400 bg-green-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-600 rounded-lg flex items-center justify-center">
              <Bell className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Alert Manager</h1>
              <p className="text-sm text-gray-400">Configure threshold-based alerts with webhook notifications</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Alert Rule
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
            <div className="text-sm text-gray-400 mb-1">Total Alerts</div>
            <div className="text-2xl font-bold text-white">{alerts.length}</div>
          </div>
          <div className="bg-gray-900 border border-green-500/30 rounded-lg p-4">
            <div className="text-sm text-gray-400 mb-1">Active</div>
            <div className="text-2xl font-bold text-green-400">{alerts.filter(a => a.enabled).length}</div>
          </div>
          <div className="bg-gray-900 border border-red-500/30 rounded-lg p-4">
            <div className="text-sm text-gray-400 mb-1">Alerting</div>
            <div className="text-2xl font-bold text-red-400">{alerts.filter(a => a.status === 'alerting').length}</div>
          </div>
          <div className="bg-gray-900 border border-yellow-500/30 rounded-lg p-4">
            <div className="text-sm text-gray-400 mb-1">Pending</div>
            <div className="text-2xl font-bold text-yellow-400">{alerts.filter(a => a.status === 'pending').length}</div>
          </div>
        </div>
      </div>

      {/* Alert Rules List */}
      <div className="space-y-4">
        {alerts.map(alert => (
          <div
            key={alert.id}
            className={`bg-gray-900 border rounded-lg p-5 transition-all ${
              alert.status === 'alerting' ? 'border-red-500 shadow-lg shadow-red-500/20' : 'border-gray-700'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-semibold text-white">{alert.name}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(alert.severity)}`}>
                    {alert.severity.toUpperCase()}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(alert.status)}`}>
                    {alert.status.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-gray-400 mb-1">Metric</div>
                    <div className="text-white font-medium">
                      {alert.metric.replace('_', ' ').toUpperCase()}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400 mb-1">Condition</div>
                    <div className="text-white font-medium">
                      {alert.condition.toUpperCase()} {alert.threshold}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400 mb-1">Duration</div>
                    <div className="text-white font-medium flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {alert.duration}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400 mb-1">Webhook</div>
                    <div className="text-white font-medium flex items-center gap-1 truncate">
                      <Webhook className="w-3 h-3" />
                      {alert.webhookUrl ? 'Configured' : 'Not set'}
                    </div>
                  </div>
                </div>

                {alert.emailTo && (
                  <div className="mt-3 flex items-center gap-2 text-sm text-gray-400">
                    <Mail className="w-4 h-4" />
                    <span>Email: {alert.emailTo}</span>
                  </div>
                )}

                {alert.lastTriggered && (
                  <div className="mt-2 text-xs text-gray-500">
                    Last triggered: {new Date(alert.lastTriggered).toLocaleString()}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 ml-4">
                <button
                  onClick={() => handleToggleAlert(alert.id)}
                  className={`p-2 rounded-lg transition-colors ${
                    alert.enabled 
                      ? 'bg-green-600 hover:bg-green-700 text-white' 
                      : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                  }`}
                  title={alert.enabled ? 'Disable' : 'Enable'}
                >
                  {alert.enabled ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setEditingAlert(alert)}
                  className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteAlert(alert.id)}
                  className="p-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {(showAddModal || editingAlert) && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-700 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">
                {editingAlert ? 'Edit Alert Rule' : 'Create New Alert Rule'}
              </h2>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingAlert(null);
                }}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Alert Name */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Alert Name</label>
                <input
                  type="text"
                  value={editingAlert ? editingAlert.name : newAlert.name}
                  onChange={(e) => editingAlert 
                    ? setEditingAlert({ ...editingAlert, name: e.target.value })
                    : setNewAlert({ ...newAlert, name: e.target.value })
                  }
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-blue-400 focus:outline-none"
                  placeholder="High GPU Temperature Alert"
                />
              </div>

              {/* Metric Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Metric</label>
                <select
                  value={editingAlert ? editingAlert.metric : newAlert.metric}
                  onChange={(e) => editingAlert 
                    ? setEditingAlert({ ...editingAlert, metric: e.target.value })
                    : setNewAlert({ ...newAlert, metric: e.target.value })
                  }
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-blue-400 focus:outline-none"
                  style={{ colorScheme: 'dark' }}
                >
                  <option value="utilization_gpu">GPU Utilization (%)</option>
                  <option value="temperature_gpu">GPU Temperature (°C)</option>
                  <option value="power_draw">Power Draw (W)</option>
                  <option value="memory_used">Memory Used (MB)</option>
                </select>
              </div>

              {/* Condition and Threshold */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Condition</label>
                  <select
                    value={editingAlert ? editingAlert.condition : newAlert.condition}
                    onChange={(e) => editingAlert 
                      ? setEditingAlert({ ...editingAlert, condition: e.target.value as any })
                      : setNewAlert({ ...newAlert, condition: e.target.value as any })
                    }
                    className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-blue-400 focus:outline-none"
                    style={{ colorScheme: 'dark' }}
                  >
                    <option value="above">Above</option>
                    <option value="below">Below</option>
                    <option value="equal">Equal to</option>
                    <option value="not_equal">Not equal to</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Threshold</label>
                  <input
                    type="number"
                    value={editingAlert ? editingAlert.threshold : newAlert.threshold}
                    onChange={(e) => editingAlert 
                      ? setEditingAlert({ ...editingAlert, threshold: Number(e.target.value) })
                      : setNewAlert({ ...newAlert, threshold: Number(e.target.value) })
                    }
                    className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-blue-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Duration and Severity */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Duration</label>
                  <select
                    value={editingAlert ? editingAlert.duration : newAlert.duration}
                    onChange={(e) => editingAlert 
                      ? setEditingAlert({ ...editingAlert, duration: e.target.value })
                      : setNewAlert({ ...newAlert, duration: e.target.value })
                    }
                    className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-blue-400 focus:outline-none"
                    style={{ colorScheme: 'dark' }}
                  >
                    <option value="1m">1 minute</option>
                    <option value="2m">2 minutes</option>
                    <option value="5m">5 minutes</option>
                    <option value="10m">10 minutes</option>
                    <option value="15m">15 minutes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Severity</label>
                  <select
                    value={editingAlert ? editingAlert.severity : newAlert.severity}
                    onChange={(e) => editingAlert 
                      ? setEditingAlert({ ...editingAlert, severity: e.target.value as any })
                      : setNewAlert({ ...newAlert, severity: e.target.value as any })
                    }
                    className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-blue-400 focus:outline-none"
                    style={{ colorScheme: 'dark' }}
                  >
                    <option value="info">Info</option>
                    <option value="warning">Warning</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>

              {/* Webhook URL */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Webhook URL</label>
                <input
                  type="url"
                  value={editingAlert ? editingAlert.webhookUrl : newAlert.webhookUrl}
                  onChange={(e) => editingAlert 
                    ? setEditingAlert({ ...editingAlert, webhookUrl: e.target.value })
                    : setNewAlert({ ...newAlert, webhookUrl: e.target.value })
                  }
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-blue-400 focus:outline-none"
                  placeholder="https://your-webhook.com/email_alert_v8.php"
                />
                <p className="text-xs text-gray-500 mt-1">POST request will be sent to this URL when alert triggers</p>
                <div className="mt-2 p-3 bg-gray-800/50 border border-gray-700 rounded-lg">
                  <p className="text-xs text-gray-400 mb-2 font-medium">Webhook Payload Format:</p>
                  <pre className="text-xs text-gray-500 overflow-x-auto">
{`{
  "check": {"name": "GPU Monitor"},
  "level": "CRIT|WARN|INFO",
  "message": "Alert description",
  "value": "92C",
  "time": "2024-01-15 14:30:45"
}`}
                  </pre>
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email Recipients</label>
                <input
                  type="email"
                  value={editingAlert ? editingAlert.emailTo : newAlert.emailTo}
                  onChange={(e) => editingAlert 
                    ? setEditingAlert({ ...editingAlert, emailTo: e.target.value })
                    : setNewAlert({ ...newAlert, emailTo: e.target.value })
                  }
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-blue-400 focus:outline-none"
                  placeholder="admin@example.com, team@example.com"
                />
                <p className="text-xs text-gray-500 mt-1">Comma-separated email addresses</p>
              </div>
            </div>

            <div className="p-6 border-t border-gray-700 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingAlert(null);
                }}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={editingAlert ? handleUpdateAlert : handleAddAlert}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                <Save className="w-4 h-4" />
                {editingAlert ? 'Update Alert' : 'Create Alert'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
