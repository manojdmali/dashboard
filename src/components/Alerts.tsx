import { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, XCircle, Info, Clock, Filter, Trash2, Check, Archive } from 'lucide-react';
import { AlertRules } from './AlertRules';
import { NotificationChannels } from './NotificationChannels';
import { EscalationPolicies } from './EscalationPolicies';
import { toast } from 'sonner';

interface Alert {
  id: string;
  type: 'info' | 'warning' | 'critical' | 'success';
  title: string;
  message: string;
  timestamp: Date;
  metric?: string;
  value?: string;
  threshold?: string;
  read: boolean;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: Date;
}

export function Alerts() {
  const [activeTab, setActiveTab] = useState<'alerts' | 'rules' | 'channels' | 'escalation'>('alerts');
  const [alerts, setAlerts] = useState<Alert[]>([
    {
      id: '1',
      type: 'critical',
      title: 'High Temperature Alert',
      message: 'GPU temperature has exceeded the critical threshold',
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      metric: 'Temperature',
      value: '86°C',
      threshold: '85°C',
      read: false,
      acknowledged: false,
    },
    {
      id: '2',
      type: 'warning',
      title: 'High Memory Usage',
      message: 'GPU memory usage is above 90%',
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      metric: 'Memory',
      value: '22.1 GB',
      threshold: '21.6 GB',
      read: false,
      acknowledged: false,
    },
    {
      id: '3',
      type: 'info',
      title: 'Driver Update Available',
      message: 'A new GPU driver version 547.12 is available',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      read: true,
      acknowledged: true,
      acknowledgedBy: 'admin@company.com',
      acknowledgedAt: new Date(Date.now() - 1000 * 60 * 60),
    },
    {
      id: '4',
      type: 'warning',
      title: 'Power Limit Reached',
      message: 'GPU has hit the power limit multiple times',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3),
      metric: 'Power',
      value: '450W',
      threshold: '450W',
      read: true,
      acknowledged: true,
      acknowledgedBy: 'ops@company.com',
      acknowledgedAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
    },
    {
      id: '5',
      type: 'success',
      title: 'Monitoring Started',
      message: 'GPU monitoring system initialized successfully',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4),
      read: true,
      acknowledged: true,
    },
    {
      id: '6',
      type: 'critical',
      title: 'Fan Speed Critical',
      message: 'GPU fan speed dropped below minimum threshold',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5),
      metric: 'Fan Speed',
      value: '25%',
      threshold: '30%',
      read: true,
      acknowledged: false,
    },
  ]);

  const [filterType, setFilterType] = useState<'all' | 'info' | 'warning' | 'critical' | 'success'>('all');
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  useEffect(() => {
    // Simulate random alerts
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        const alertTypes: Array<'info' | 'warning' | 'critical' | 'success'> = ['info', 'warning', 'critical'];
        const type = alertTypes[Math.floor(Math.random() * alertTypes.length)];
        
        const messages = {
          info: ['Performance state changed', 'Process started using GPU', 'Clock speed adjusted'],
          warning: ['Temperature rising', 'Memory usage high', 'Fan speed increasing'],
          critical: ['Temperature critical', 'Memory exhausted', 'Power throttling'],
        };

        const newAlert: Alert = {
          id: Date.now().toString(),
          type,
          title: messages[type][Math.floor(Math.random() * messages[type].length)],
          message: 'GPU metric has changed significantly',
          timestamp: new Date(),
          read: false,
          acknowledged: false,
        };

        setAlerts(prev => [newAlert, ...prev]);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const filteredAlerts = alerts
    .filter(alert => filterType === 'all' || alert.type === filterType)
    .filter(alert => !showUnreadOnly || !alert.read);

  const handleMarkAsRead = (id: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === id ? { ...alert, read: true } : alert
    ));
  };

  const handleMarkAllAsRead = () => {
    setAlerts(prev => prev.map(alert => ({ ...alert, read: true })));
  };

  const handleDeleteAlert = (id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  };

  const handleClearAll = () => {
    setAlerts([]);
  };

  const handleAcknowledgeAlert = (id: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === id ? { ...alert, acknowledged: true, acknowledgedBy: 'user@company.com', acknowledgedAt: new Date() } : alert
    ));
  };

  const handleAcknowledgeAll = () => {
    setAlerts(prev => prev.map(alert => ({ ...alert, acknowledged: true, acknowledgedBy: 'user@company.com', acknowledgedAt: new Date() })));
  };

  const handleBulkAcknowledge = () => {
    setAlerts(prev => prev.map(alert => ({ ...alert, acknowledged: true, acknowledgedBy: 'user@company.com', acknowledgedAt: new Date() })));
  };

  const getAlertIcon = (type: Alert['type']) => {
    switch (type) {
      case 'critical':
        return <XCircle className="w-5 h-5" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5" />;
      case 'success':
        return <CheckCircle className="w-5 h-5" />;
      default:
        return <Info className="w-5 h-5" />;
    }
  };

  const getAlertColor = (type: Alert['type']) => {
    switch (type) {
      case 'critical':
        return 'border-red-500 bg-red-500/10';
      case 'warning':
        return 'border-orange-500 bg-orange-500/10';
      case 'success':
        return 'border-green-500 bg-green-500/10';
      default:
        return 'border-blue-500 bg-blue-500/10';
    }
  };

  const getTextColor = (type: Alert['type']) => {
    switch (type) {
      case 'critical':
        return 'text-red-400';
      case 'warning':
        return 'text-orange-400';
      case 'success':
        return 'text-green-400';
      default:
        return 'text-blue-400';
    }
  };

  const unreadCount = alerts.filter(a => !a.read).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-slate-100 mb-1 text-2xl">Alert Management Center</h2>
          <p className="text-slate-400">Comprehensive alert monitoring, rules, and notification system</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-slate-800/50">
        {[
          { id: 'alerts' as const, label: 'Active Alerts', icon: AlertTriangle },
          { id: 'rules' as const, label: 'Alert Rules', icon: Filter },
          { id: 'channels' as const, label: 'Notification Channels', icon: Archive },
          { id: 'escalation' as const, label: 'Escalation', icon: Clock },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-t-xl transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 text-cyan-400 border-t border-x border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/30'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'alerts' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex gap-2">
              <button
                onClick={handleMarkAllAsRead}
                disabled={unreadCount === 0}
                className="px-4 py-2 bg-slate-800/50 text-slate-300 rounded-xl hover:bg-slate-700/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm border border-slate-700/30"
              >
                Mark All Read
              </button>
              <button
                onClick={handleBulkAcknowledge}
                className="px-4 py-2 bg-green-600/20 text-green-400 rounded-xl hover:bg-green-600/30 transition-colors text-sm border border-green-500/30"
              >
                <Check className="w-4 h-4 inline mr-2" />
                Acknowledge All
              </button>
            </div>
            <button
              onClick={handleClearAll}
              className="px-4 py-2 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-xl hover:from-red-500 hover:to-pink-500 transition-all shadow-lg text-sm"
            >
              Clear All
            </button>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-5 gap-4 mb-6">
            <div className="bg-gradient-to-br from-slate-700/20 to-slate-800/10 border border-slate-700/30 rounded-2xl p-4 shadow-xl">
              <div className="text-slate-400 text-sm mb-2">Total Alerts</div>
              <div className="text-2xl text-slate-100">{alerts.length}</div>
            </div>
            <div className="bg-gradient-to-br from-red-500/10 to-pink-500/5 border border-red-500/20 rounded-2xl p-4 shadow-xl">
              <div className="text-slate-400 text-sm mb-2">Critical</div>
              <div className="text-2xl text-red-400">{alerts.filter(a => a.type === 'critical').length}</div>
            </div>
            <div className="bg-gradient-to-br from-orange-500/10 to-amber-500/5 border border-orange-500/20 rounded-2xl p-4 shadow-xl">
              <div className="text-slate-400 text-sm mb-2">Warnings</div>
              <div className="text-2xl text-orange-400">{alerts.filter(a => a.type === 'warning').length}</div>
            </div>
            <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/5 border border-blue-500/20 rounded-2xl p-4 shadow-xl">
              <div className="text-slate-400 text-sm mb-2">Unread</div>
              <div className="text-2xl text-blue-400">{unreadCount}</div>
            </div>
            <div className="bg-gradient-to-br from-yellow-500/10 to-amber-500/5 border border-yellow-500/20 rounded-2xl p-4 shadow-xl">
              <div className="text-slate-400 text-sm mb-2">Unacknowledged</div>
              <div className="text-2xl text-yellow-400">{alerts.filter(a => !a.acknowledged).length}</div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-slate-400" />
              <span className="text-slate-400 text-sm">Filter:</span>
            </div>
            <div className="flex gap-2">
              {(['all', 'critical', 'warning', 'info', 'success'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-4 py-2 rounded-lg text-sm transition-colors capitalize ${
                    filterType === type
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 ml-auto cursor-pointer">
              <input
                type="checkbox"
                checked={showUnreadOnly}
                onChange={(e) => setShowUnreadOnly(e.target.checked)}
                className="w-4 h-4 rounded bg-slate-800 border-slate-600 text-blue-600 focus:ring-2 focus:ring-blue-600"
              />
              <span className="text-slate-300 text-sm">Unread only</span>
            </label>
          </div>

          {/* Alerts List */}
          <div className="space-y-4 mb-6">
            {filteredAlerts.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-12 text-center">
                <CheckCircle className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400">No alerts to display</p>
              </div>
            ) : (
              filteredAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`bg-slate-900 border-l-4 rounded-lg p-6 transition-all ${
                    getAlertColor(alert.type)
                  } ${alert.read ? 'opacity-60' : ''}`}
                >
                  <div className="flex items-start gap-4">
                    <div className={getTextColor(alert.type)}>
                      {getAlertIcon(alert.type)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className={`${getTextColor(alert.type)} mb-1`}>
                            {alert.title}
                            {!alert.read && (
                              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs bg-blue-500/20 text-blue-400">
                                New
                              </span>
                            )}
                          </h3>
                          <p className="text-slate-300 text-sm">{alert.message}</p>
                        </div>
                        
                        <button
                          onClick={() => handleDeleteAlert(alert.id)}
                          className="text-slate-500 hover:text-slate-300 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {(alert.metric || alert.value || alert.threshold) && (
                        <div className="grid grid-cols-3 gap-4 mt-4 p-3 bg-slate-800/50 rounded">
                          {alert.metric && (
                            <div>
                              <div className="text-slate-500 text-xs mb-1">Metric</div>
                              <div className="text-slate-300 text-sm">{alert.metric}</div>
                            </div>
                          )}
                          {alert.value && (
                            <div>
                              <div className="text-slate-500 text-xs mb-1">Current Value</div>
                              <div className="text-slate-300 text-sm">{alert.value}</div>
                            </div>
                          )}
                          {alert.threshold && (
                            <div>
                              <div className="text-slate-500 text-xs mb-1">Threshold</div>
                              <div className="text-slate-300 text-sm">{alert.threshold}</div>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-2 text-slate-500 text-sm">
                          <Clock className="w-4 h-4" />
                          {alert.timestamp.toLocaleString()}
                        </div>
                        
                        {!alert.read && (
                          <button
                            onClick={() => handleMarkAsRead(alert.id)}
                            className="text-blue-400 hover:text-blue-300 text-sm transition-colors"
                          >
                            Mark as read
                          </button>
                        )}
                      </div>

                      {!alert.acknowledged && (
                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center gap-2 text-slate-500 text-sm">
                            <Check className="w-4 h-4" />
                            Acknowledge
                          </div>
                          
                          <button
                            onClick={() => handleAcknowledgeAlert(alert.id)}
                            className="text-blue-400 hover:text-blue-300 text-sm transition-colors"
                          >
                            Acknowledge
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'rules' && <AlertRules />}
      {activeTab === 'channels' && <NotificationChannels />}
      {activeTab === 'escalation' && <EscalationPolicies />}
    </div>
  );
}