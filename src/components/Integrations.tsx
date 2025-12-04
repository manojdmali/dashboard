import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, ExternalLink, Settings, BarChart3, Database, DollarSign, Activity, RefreshCw } from 'lucide-react';

interface Integration {
  id: string;
  name: string;
  description: string;
  status: 'connected' | 'disconnected' | 'error' | 'syncing';
  icon: any;
  color: string;
  metrics?: {
    label: string;
    value: string;
  }[];
  endpoint?: string;
  version?: string;
}

export function Integrations() {
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: 'dcgm',
      name: 'NVIDIA DCGM',
      description: 'Data Center GPU Manager - Enterprise GPU monitoring',
      status: 'connected',
      icon: Activity,
      color: 'green',
      endpoint: 'http://dcgm-exporter:9400/metrics',
      version: '3.1.8',
      metrics: [
        { label: 'Active GPUs', value: '24' },
        { label: 'Collection Interval', value: '10s' },
        { label: 'Metrics Collected', value: '147' },
        { label: 'Last Scrape', value: '2s ago' },
      ],
    },
    {
      id: 'prometheus',
      name: 'Prometheus',
      description: 'Time-series metrics collection and storage',
      status: 'connected',
      icon: Database,
      color: 'orange',
      endpoint: 'http://prometheus:9090',
      version: '2.48.0',
      metrics: [
        { label: 'Scrape Targets', value: '32' },
        { label: 'Samples/sec', value: '15.2K' },
        { label: 'Storage Size', value: '1.2 TB' },
        { label: 'Retention', value: '15 days' },
      ],
    },
    {
      id: 'grafana',
      name: 'Grafana',
      description: 'Visualization and analytics platform',
      status: 'connected',
      icon: BarChart3,
      color: 'blue',
      endpoint: 'http://grafana:3000',
      version: '10.2.2',
      metrics: [
        { label: 'Dashboards', value: '18' },
        { label: 'Active Users', value: '45' },
        { label: 'Data Sources', value: '5' },
        { label: 'Alerts', value: '23' },
      ],
    },
    {
      id: 'kubecost',
      name: 'Kubecost',
      description: 'Kubernetes cost monitoring and optimization',
      status: 'connected',
      icon: DollarSign,
      color: 'purple',
      endpoint: 'http://kubecost:9090',
      version: '1.108.0',
      metrics: [
        { label: 'Monthly Cost', value: '$12,450' },
        { label: 'GPU Utilization', value: '67%' },
        { label: 'Cost Efficiency', value: '82%' },
        { label: 'Tracked Clusters', value: '3' },
      ],
    },
  ]);

  const [refreshing, setRefreshing] = useState<string | null>(null);

  const handleRefresh = (id: string) => {
    setRefreshing(id);
    setTimeout(() => {
      setRefreshing(null);
    }, 1500);
  };

  const getStatusIcon = (status: Integration['status']) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'disconnected':
        return <XCircle className="w-5 h-5 text-red-400" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-orange-400" />;
      case 'syncing':
        return <RefreshCw className="w-5 h-5 text-blue-400 animate-spin" />;
    }
  };

  const getStatusColor = (status: Integration['status']) => {
    switch (status) {
      case 'connected':
        return 'from-green-500/10 to-emerald-500/5 border-green-500/20';
      case 'disconnected':
        return 'from-red-500/10 to-pink-500/5 border-red-500/20';
      case 'error':
        return 'from-orange-500/10 to-amber-500/5 border-orange-500/20';
      case 'syncing':
        return 'from-blue-500/10 to-cyan-500/5 border-blue-500/20';
    }
  };

  const getColorClasses = (color: string) => {
    const colorMap: Record<string, string> = {
      green: 'from-green-500/10 to-emerald-500/5 border-green-500/30',
      orange: 'from-orange-500/10 to-red-500/5 border-orange-500/30',
      blue: 'from-blue-500/10 to-cyan-500/5 border-blue-500/30',
      purple: 'from-purple-500/10 to-pink-500/5 border-purple-500/30',
    };
    return colorMap[color] || colorMap.blue;
  };

  const getIconColor = (color: string) => {
    const colorMap: Record<string, string> = {
      green: 'bg-green-500/20 text-green-400',
      orange: 'bg-orange-500/20 text-orange-400',
      blue: 'bg-blue-500/20 text-blue-400',
      purple: 'bg-purple-500/20 text-purple-400',
    };
    return colorMap[color] || colorMap.blue;
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-slate-100 mb-1 text-2xl">Monitoring & Observability</h2>
        <p className="text-slate-400">Enterprise monitoring tools and integrations</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-4 gap-6 mb-6">
        <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/5 border border-green-500/20 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <div className="text-sm text-slate-400">Active Integrations</div>
              <div className="text-2xl text-green-400">
                {integrations.filter(i => i.status === 'connected').length}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/5 border border-blue-500/20 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <Database className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <div className="text-sm text-slate-400">Data Sources</div>
              <div className="text-2xl text-blue-400">5</div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/5 border border-purple-500/20 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <div className="text-sm text-slate-400">Dashboards</div>
              <div className="text-2xl text-purple-400">18</div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500/10 to-amber-500/5 border border-orange-500/20 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center">
              <Activity className="w-6 h-6 text-orange-400" />
            </div>
            <div>
              <div className="text-sm text-slate-400">Metrics/sec</div>
              <div className="text-2xl text-orange-400">15.2K</div>
            </div>
          </div>
        </div>
      </div>

      {/* Integration Cards */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {integrations.map((integration) => {
          const Icon = integration.icon;
          return (
            <div
              key={integration.id}
              className={`bg-gradient-to-br ${getColorClasses(integration.color)} border rounded-2xl p-6 shadow-xl backdrop-blur-xl`}
            >
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 ${getIconColor(integration.color)} rounded-xl flex items-center justify-center`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-slate-100 text-lg mb-1">{integration.name}</h3>
                    <p className="text-slate-400 text-sm">{integration.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusIcon(integration.status)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                {integration.metrics?.map((metric, idx) => (
                  <div key={idx} className="bg-slate-900/30 rounded-xl p-3 border border-slate-800/30">
                    <div className="text-xs text-slate-400 mb-1">{metric.label}</div>
                    <div className="text-slate-100">{metric.value}</div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-800/30">
                <div className="flex items-center gap-4">
                  <div className="text-xs text-slate-500">
                    Version: <span className="text-slate-400">{integration.version}</span>
                  </div>
                  {integration.endpoint && (
                    <a
                      href={integration.endpoint}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Open
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRefresh(integration.id)}
                    className="p-2 hover:bg-slate-800/50 rounded-lg transition-colors"
                    disabled={refreshing === integration.id}
                  >
                    <RefreshCw className={`w-4 h-4 text-slate-400 ${refreshing === integration.id ? 'animate-spin' : ''}`} />
                  </button>
                  <button className="p-2 hover:bg-slate-800/50 rounded-lg transition-colors">
                    <Settings className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* DCGM Detailed Configuration */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6 mb-6 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center">
            <Activity className="w-5 h-5 text-green-400" />
          </div>
          <div>
            <h3 className="text-slate-100 text-lg">DCGM Configuration</h3>
            <p className="text-slate-400 text-sm">NVIDIA Data Center GPU Manager settings</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="text-slate-400 text-sm mb-3">Collection Settings</div>
            <div className="flex justify-between py-2 border-b border-slate-800/30">
              <span className="text-slate-400 text-sm">Update Interval</span>
              <span className="text-green-400 text-sm">10 seconds</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-800/30">
              <span className="text-slate-400 text-sm">Field Groups</span>
              <span className="text-slate-300 text-sm">12 enabled</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-800/30">
              <span className="text-slate-400 text-sm">GPU Devices</span>
              <span className="text-slate-300 text-sm">24 detected</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-400 text-sm">Exporter Port</span>
              <span className="text-cyan-400 text-sm">9400</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-slate-400 text-sm mb-3">Metrics Enabled</div>
            <div className="flex items-center gap-2 py-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-slate-300 text-sm">GPU Utilization</span>
            </div>
            <div className="flex items-center gap-2 py-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-slate-300 text-sm">Memory Usage</span>
            </div>
            <div className="flex items-center gap-2 py-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-slate-300 text-sm">Temperature & Power</span>
            </div>
            <div className="flex items-center gap-2 py-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-slate-300 text-sm">ECC Errors</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-slate-400 text-sm mb-3">Advanced Features</div>
            <div className="flex items-center gap-2 py-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-slate-300 text-sm">Field Grouping</span>
            </div>
            <div className="flex items-center gap-2 py-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-slate-300 text-sm">Health Monitoring</span>
            </div>
            <div className="flex items-center gap-2 py-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-slate-300 text-sm">Process Tracking</span>
            </div>
            <div className="flex items-center gap-2 py-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-slate-300 text-sm">Policy Management</span>
            </div>
          </div>
        </div>
      </div>

      {/* Prometheus Configuration */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6 mb-6 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-orange-500/20 rounded-xl flex items-center justify-center">
            <Database className="w-5 h-5 text-orange-400" />
          </div>
          <div>
            <h3 className="text-slate-100 text-lg">Prometheus Configuration</h3>
            <p className="text-slate-400 text-sm">Time-series database and scrape settings</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/30">
            <h4 className="text-slate-100 mb-4">Scrape Targets</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-slate-300 text-sm">dcgm-exporter</span>
                </div>
                <span className="text-slate-500 text-xs">24 instances</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-slate-300 text-sm">node-exporter</span>
                </div>
                <span className="text-slate-500 text-xs">32 instances</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-slate-300 text-sm">kubelet</span>
                </div>
                <span className="text-slate-500 text-xs">8 instances</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-slate-300 text-sm">kube-state-metrics</span>
                </div>
                <span className="text-slate-500 text-xs">1 instance</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/30">
            <h4 className="text-slate-100 mb-4">Storage Settings</h4>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-slate-700/30">
                <span className="text-slate-400 text-sm">Retention Time</span>
                <span className="text-slate-300 text-sm">15 days</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-700/30">
                <span className="text-slate-400 text-sm">Storage Size</span>
                <span className="text-orange-400 text-sm">1.2 TB</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-700/30">
                <span className="text-slate-400 text-sm">Scrape Interval</span>
                <span className="text-slate-300 text-sm">30s</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-400 text-sm">Sample Rate</span>
                <span className="text-green-400 text-sm">15.2K/s</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grafana & Kubecost */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h3 className="text-slate-100 text-lg">Grafana Dashboards</h3>
              <p className="text-slate-400 text-sm">Available visualization dashboards</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="bg-slate-800/30 rounded-lg p-3 border border-slate-700/30 hover:border-blue-500/30 transition-colors cursor-pointer">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 text-sm">GPU Cluster Overview</span>
                <ExternalLink className="w-4 h-4 text-blue-400" />
              </div>
            </div>
            <div className="bg-slate-800/30 rounded-lg p-3 border border-slate-700/30 hover:border-blue-500/30 transition-colors cursor-pointer">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 text-sm">DCGM Metrics Dashboard</span>
                <ExternalLink className="w-4 h-4 text-blue-400" />
              </div>
            </div>
            <div className="bg-slate-800/30 rounded-lg p-3 border border-slate-700/30 hover:border-blue-500/30 transition-colors cursor-pointer">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 text-sm">GPU Utilization Heatmap</span>
                <ExternalLink className="w-4 h-4 text-blue-400" />
              </div>
            </div>
            <div className="bg-slate-800/30 rounded-lg p-3 border border-slate-700/30 hover:border-blue-500/30 transition-colors cursor-pointer">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 text-sm">Error & Health Monitoring</span>
                <ExternalLink className="w-4 h-4 text-blue-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h3 className="text-slate-100 text-lg">Kubecost Analytics</h3>
              <p className="text-slate-400 text-sm">Cost optimization insights</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-800/30 rounded-lg p-4 border border-slate-700/30">
              <div className="text-slate-400 text-sm mb-2">Monthly GPU Cost</div>
              <div className="text-2xl text-purple-400 mb-1">$12,450</div>
              <div className="text-xs text-green-400">↓ 8% vs last month</div>
            </div>
            <div className="bg-slate-800/30 rounded-lg p-4 border border-slate-700/30">
              <div className="text-slate-400 text-sm mb-2">Cost Efficiency Score</div>
              <div className="flex items-center gap-3">
                <div className="flex-1 bg-slate-700/30 rounded-full h-2">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-400 h-2 rounded-full" style={{ width: '82%' }}></div>
                </div>
                <span className="text-slate-100">82%</span>
              </div>
            </div>
            <div className="bg-slate-800/30 rounded-lg p-4 border border-slate-700/30">
              <div className="text-slate-400 text-sm mb-2">Savings Opportunity</div>
              <div className="text-lg text-orange-400">$2,340/month</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
