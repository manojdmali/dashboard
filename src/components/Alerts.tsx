import { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, XCircle, Info, Clock, Filter, Trash2, Check, Archive, Plus, X, Save } from 'lucide-react';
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

interface AlertPolicy {
  id: string;
  name: string;
  metric: string;
  condition: 'greater_than' | 'less_than' | 'equals';
  threshold: number;
  severity: 'info' | 'warning' | 'critical';
  enabled: boolean;
  description: string;
  createdAt: Date;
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
  const [filterMetric, setFilterMetric] = useState<string>('all');
  const [filterTimeRange, setFilterTimeRange] = useState<'1h' | '6h' | '24h' | '7d' | 'all'>('all');
  const [sortBy, setSortBy] = useState<'timestamp' | 'type' | 'metric'>('timestamp');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showAddPolicy, setShowAddPolicy] = useState(false);
  const [policies, setPolicies] = useState<AlertPolicy[]>([
    {
      id: '1',
      name: 'High Temperature Alert',
      metric: 'Temperature',
      condition: 'greater_than',
      threshold: 85,
      severity: 'critical',
      enabled: true,
      description: 'Alert when GPU temperature exceeds 85°C',
      createdAt: new Date(Date.now() - 86400000)
    }
  ]);
  const [newPolicy, setNewPolicy] = useState<Omit<AlertPolicy, 'id' | 'createdAt'>>({
    name: '',
    metric: 'Temperature',
    condition: 'greater_than',
    threshold: 80,
    severity: 'warning',
    enabled: true,
    description: ''
  });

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

  const getTimeRangeFilter = (timeRange: string) => {
    const now = Date.now();
    switch (timeRange) {
      case '1h': return now - 60 * 60 * 1000;
      case '6h': return now - 6 * 60 * 60 * 1000;
      case '24h': return now - 24 * 60 * 60 * 1000;
      case '7d': return now - 7 * 24 * 60 * 60 * 1000;
      default: return 0;
    }
  };

  const uniqueMetrics = [...new Set(alerts.filter(a => a.metric).map(a => a.metric))];

  const filteredAlerts = alerts
    .filter(alert => filterType === 'all' || alert.type === filterType)
    .filter(alert => !showUnreadOnly || !alert.read)
    .filter(alert => filterMetric === 'all' || alert.metric === filterMetric)
    .filter(alert => filterTimeRange === 'all' || alert.timestamp.getTime() >= getTimeRangeFilter(filterTimeRange))
    .sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'timestamp':
          comparison = a.timestamp.getTime() - b.timestamp.getTime();
          break;
        case 'type':
          const typeOrder = { critical: 0, warning: 1, info: 2, success: 3 };
          comparison = typeOrder[a.type] - typeOrder[b.type];
          break;
        case 'metric':
          comparison = (a.metric || '').localeCompare(b.metric || '');
          break;
      }
      return sortOrder === 'desc' ? -comparison : comparison;
    });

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

  const handleAddPolicy = () => {
    if (!newPolicy.name || !newPolicy.description) {
      toast.error('Please fill all required fields');
      return;
    }

    const policy: AlertPolicy = {
      ...newPolicy,
      id: Date.now().toString(),
      createdAt: new Date()
    };

    setPolicies(prev => [policy, ...prev]);
    setNewPolicy({
      name: '',
      metric: 'Temperature',
      condition: 'greater_than',
      threshold: 80,
      severity: 'warning',
      enabled: true,
      description: ''
    });
    setShowAddPolicy(false);
    toast.success(`Policy "${policy.name}" created successfully`);
  };

  const handleDeletePolicy = (id: string) => {
    const policy = policies.find(p => p.id === id);
    setPolicies(prev => prev.filter(p => p.id !== id));
    toast.success(`Policy "${policy?.name}" deleted`);
  };

  const handleTogglePolicy = (id: string) => {
    setPolicies(prev => prev.map(p => 
      p.id === id ? { ...p, enabled: !p.enabled } : p
    ));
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
    <div className="p-4 lg:p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-slate-100 mb-1 text-xl lg:text-2xl font-bold">Alert Management Center</h2>
          <p className="text-slate-400">Comprehensive alert monitoring, rules, and notification system</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-slate-800/50 overflow-x-auto">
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
              className={`flex items-center gap-2 px-4 lg:px-6 py-3 rounded-t-xl transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 text-cyan-400 border-t border-x border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/30'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'alerts' && (
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={handleMarkAllAsRead}
                disabled={unreadCount === 0}
                className="px-3 py-2 bg-slate-800/50 text-slate-300 rounded-xl hover:bg-slate-700/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm border border-slate-700/30"
              >
                Mark All Read
              </button>
              <button
                onClick={handleBulkAcknowledge}
                className="px-3 py-2 bg-green-600/20 text-green-400 rounded-xl hover:bg-green-600/30 transition-colors text-sm border border-green-500/30"
              >
                <Check className="w-4 h-4 inline mr-2" />
                <span className="hidden sm:inline">Acknowledge All</span>
                <span className="sm:hidden">Ack All</span>
              </button>
              <button
                onClick={() => setShowAddPolicy(true)}
                className="px-3 py-2 bg-cyan-600/20 text-cyan-400 rounded-xl hover:bg-cyan-600/30 transition-colors text-sm border border-cyan-500/30"
              >
                <Plus className="w-4 h-4 inline mr-2" />
                <span className="hidden sm:inline">Add Policy</span>
                <span className="sm:hidden">Add</span>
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
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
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

          {/* Enhanced Filters */}
          <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-4 h-4 text-cyan-400" />
              <span className="text-slate-100 font-medium">Filters & Sorting</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Alert Type Filter */}
              <div>
                <label className="block text-slate-400 text-xs mb-2">Alert Type</label>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-600"
                >
                  <option value="all">All Types</option>
                  <option value="critical">Critical</option>
                  <option value="warning">Warning</option>
                  <option value="info">Info</option>
                  <option value="success">Success</option>
                </select>
              </div>

              {/* Metric Filter */}
              <div>
                <label className="block text-slate-400 text-xs mb-2">Metric</label>
                <select
                  value={filterMetric}
                  onChange={(e) => setFilterMetric(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-600"
                >
                  <option value="all">All Metrics</option>
                  {uniqueMetrics.map(metric => (
                    <option key={metric} value={metric}>{metric}</option>
                  ))}
                </select>
              </div>

              {/* Time Range Filter */}
              <div>
                <label className="block text-slate-400 text-xs mb-2">Time Range</label>
                <select
                  value={filterTimeRange}
                  onChange={(e) => setFilterTimeRange(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-600"
                >
                  <option value="all">All Time</option>
                  <option value="1h">Last Hour</option>
                  <option value="6h">Last 6 Hours</option>
                  <option value="24h">Last 24 Hours</option>
                  <option value="7d">Last 7 Days</option>
                </select>
              </div>

              {/* Sort Options */}
              <div>
                <label className="block text-slate-400 text-xs mb-2">Sort By</label>
                <div className="flex gap-1">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-600"
                  >
                    <option value="timestamp">Time</option>
                    <option value="type">Severity</option>
                    <option value="metric">Metric</option>
                  </select>
                  <button
                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                    className="px-2 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-400 hover:text-cyan-400 transition-colors"
                    title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
                  >
                    {sortOrder === 'desc' ? '↓' : '↑'}
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Filters */}
            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-800/50">
              <span className="text-slate-400 text-xs">Quick:</span>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showUnreadOnly}
                  onChange={(e) => setShowUnreadOnly(e.target.checked)}
                  className="w-3 h-3 rounded bg-slate-800 border-slate-600 text-cyan-600 focus:ring-1 focus:ring-cyan-600"
                />
                <span className="text-slate-300 text-xs">Unread only</span>
              </label>
              <span className="text-slate-600 mx-2">•</span>
              <span className="text-slate-400 text-xs">{filteredAlerts.length} of {alerts.length} alerts</span>
            </div>
          </div>

          {/* Compact Alerts List */}
          <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl overflow-hidden">
            {filteredAlerts.length === 0 ? (
              <div className="p-12 text-center">
                <CheckCircle className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400">No alerts match your filters</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-800/50">
                {filteredAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-4 hover:bg-slate-800/30 transition-all border-l-4 ${
                      getAlertColor(alert.type)
                    } ${alert.read ? 'opacity-70' : ''}`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Alert Icon & Type */}
                      <div className={`flex-shrink-0 ${getTextColor(alert.type)}`}>
                        {getAlertIcon(alert.type)}
                      </div>
                      
                      {/* Alert Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className={`text-sm font-medium ${getTextColor(alert.type)} truncate`}>
                                {alert.title}
                              </h4>
                              {!alert.read && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                                  New
                                </span>
                              )}
                              {!alert.acknowledged && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
                                  Unack
                                </span>
                              )}
                            </div>
                            <p className="text-slate-400 text-xs mb-2 line-clamp-2">{alert.message}</p>
                            
                            {/* Compact Metrics */}
                            {(alert.metric || alert.value) && (
                              <div className="flex items-center gap-4 text-xs">
                                {alert.metric && (
                                  <span className="text-slate-500">
                                    <span className="text-slate-400">{alert.metric}:</span> {alert.value}
                                  </span>
                                )}
                                {alert.threshold && (
                                  <span className="text-slate-500">
                                    <span className="text-slate-400">Threshold:</span> {alert.threshold}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                          
                          {/* Timestamp & Actions */}
                          <div className="flex items-center gap-2 ml-4">
                            <span className="text-slate-500 text-xs whitespace-nowrap">
                              {alert.timestamp.toLocaleTimeString()}
                            </span>
                            <div className="flex items-center gap-1">
                              {!alert.read && (
                                <button
                                  onClick={() => handleMarkAsRead(alert.id)}
                                  className="p-1 text-slate-500 hover:text-cyan-400 transition-colors"
                                  title="Mark as read"
                                >
                                  <Check className="w-3 h-3" />
                                </button>
                              )}
                              {!alert.acknowledged && (
                                <button
                                  onClick={() => handleAcknowledgeAlert(alert.id)}
                                  className="p-1 text-slate-500 hover:text-green-400 transition-colors"
                                  title="Acknowledge"
                                >
                                  <CheckCircle className="w-3 h-3" />
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteAlert(alert.id)}
                                className="p-1 text-slate-500 hover:text-red-400 transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Alert Policies Section */}
          <div className="mt-8">
            <h3 className="text-slate-100 text-lg mb-4">Active Alert Policies ({policies.length})</h3>
            <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl overflow-hidden">
              {policies.map((policy) => (
                <div key={policy.id} className="p-4 border-b border-slate-800/50 last:border-b-0 hover:bg-slate-800/30 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-slate-100 font-medium">{policy.name}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          policy.severity === 'critical' ? 'bg-red-500/20 text-red-400' :
                          policy.severity === 'warning' ? 'bg-orange-500/20 text-orange-400' :
                          'bg-blue-500/20 text-blue-400'
                        }`}>
                          {policy.severity}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          policy.enabled ? 'bg-green-500/20 text-green-400' : 'bg-slate-500/20 text-slate-400'
                        }`}>
                          {policy.enabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                      <p className="text-slate-400 text-sm mb-2">{policy.description}</p>
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span>{policy.metric} {policy.condition.replace('_', ' ')} {policy.threshold}</span>
                        <span>Created {policy.createdAt.toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleTogglePolicy(policy.id)}
                        className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                          policy.enabled 
                            ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' 
                            : 'bg-slate-500/20 text-slate-400 hover:bg-slate-500/30'
                        }`}
                      >
                        {policy.enabled ? 'Disable' : 'Enable'}
                      </button>
                      <button
                        onClick={() => handleDeletePolicy(policy.id)}
                        className="p-1 text-slate-500 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add Policy Modal */}
      {showAddPolicy && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-slate-100 text-lg">Add Alert Policy</h3>
              <button
                onClick={() => setShowAddPolicy(false)}
                className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-slate-400 text-sm mb-2">Policy Name *</label>
                <input
                  type="text"
                  value={newPolicy.name}
                  onChange={(e) => setNewPolicy({ ...newPolicy, name: e.target.value })}
                  placeholder="High GPU Temperature"
                  className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 text-sm mb-2">Metric</label>
                  <select
                    value={newPolicy.metric}
                    onChange={(e) => setNewPolicy({ ...newPolicy, metric: e.target.value })}
                    className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600"
                  >
                    <option value="Temperature">Temperature</option>
                    <option value="Memory">Memory</option>
                    <option value="Power">Power</option>
                    <option value="Utilization">Utilization</option>
                    <option value="Fan Speed">Fan Speed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 text-sm mb-2">Condition</label>
                  <select
                    value={newPolicy.condition}
                    onChange={(e) => setNewPolicy({ ...newPolicy, condition: e.target.value as any })}
                    className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600"
                  >
                    <option value="greater_than">Greater than</option>
                    <option value="less_than">Less than</option>
                    <option value="equals">Equals</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 text-sm mb-2">Threshold</label>
                  <input
                    type="number"
                    value={newPolicy.threshold}
                    onChange={(e) => setNewPolicy({ ...newPolicy, threshold: parseFloat(e.target.value) })}
                    className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 text-sm mb-2">Severity</label>
                  <select
                    value={newPolicy.severity}
                    onChange={(e) => setNewPolicy({ ...newPolicy, severity: e.target.value as any })}
                    className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600"
                  >
                    <option value="info">Info</option>
                    <option value="warning">Warning</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 text-sm mb-2">Description *</label>
                <textarea
                  value={newPolicy.description}
                  onChange={(e) => setNewPolicy({ ...newPolicy, description: e.target.value })}
                  placeholder="Describe when this alert should trigger..."
                  rows={3}
                  className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600 resize-none"
                />
              </div>

              <button
                onClick={handleAddPolicy}
                className="w-full px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:shadow-lg hover:shadow-cyan-500/20 transition-all flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                Create Policy
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'rules' && <AlertRules />}
      {activeTab === 'channels' && <NotificationChannels />}
      {activeTab === 'escalation' && <EscalationPolicies />}
    </div>
  );
}