import { useState, useEffect } from 'react';
import { BarChart3, Settings, ExternalLink, RefreshCw, Maximize2, Minimize2, TrendingUp, Activity, Database, Zap, AlertCircle, MapPin } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface FilterState {
  dataCenter: string;
  rack: string;
  gpu: string;
}

interface GrafanaAnalyticsProps {
  filters: FilterState;
}

interface DashboardPanel {
  id: string;
  title: string;
  metric: string;
  description: string;
  color: string;
  icon: string;
  grafanaUrl: string;
}

interface PrometheusConfig {
  prometheusUrl: string;
  grafanaUrl: string;
  refreshInterval: number;
  dataRetention: string;
  scrapeInterval: string;
}

export function GrafanaAnalytics({ filters }: GrafanaAnalyticsProps) {
  const [showConfig, setShowConfig] = useState(false);
  const [expandedPanel, setExpandedPanel] = useState<string | null>(null);
  const [config, setConfig] = useState<PrometheusConfig>({
    prometheusUrl: 'http://prometheus:9090',
    grafanaUrl: 'http://grafana:3000',
    refreshInterval: 5,
    dataRetention: '15d',
    scrapeInterval: '15s',
  });

  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'connecting'>('connected');
  const [lastSync, setLastSync] = useState(new Date());

  // Grafana Dashboard Panels
  const dashboardPanels: DashboardPanel[] = [
    {
      id: 'gpu-temperature',
      title: 'GPU Temperature',
      metric: 'DCGM_FI_DEV_GPU_TEMP',
      description: 'GPU temperature monitoring dashboard',
      color: 'orange',
      icon: 'thermometer',
      grafanaUrl: 'https://snapshots.raintank.io/dashboard/snapshot/nXv5OdDTqAxE8OpPu6vdeIneJLnCRp39',
    },
    {
      id: 'grafana-analytics',
      title: 'Grafana Analytics',
      metric: 'Real-time metrics visualization',
      description: 'Real-time metrics visualization powered by Prometheus & Grafana',
      color: 'cyan',
      icon: 'activity',
      grafanaUrl: 'https://snapshots.raintank.io/dashboard/snapshot/YoQFpLA9oXfaDJHY5DdV0eOOLwG9TKEJ',
    },
    {
      id: 'dashboard-snapshot',
      title: 'Dashboard Snapshot',
      metric: 'System metrics overview',
      description: 'Comprehensive system and GPU metrics dashboard',
      color: 'purple',
      icon: 'database',
      grafanaUrl: 'https://snapshots.raintank.io/dashboard/snapshot/9oZMjxRA1PhGq8Xy2tWTuZ5XD3BUAf9N',
    },
    {
      id: 'metrics-dashboard',
      title: 'Metrics Dashboard',
      metric: 'Advanced metrics visualization',
      description: 'Advanced monitoring and metrics dashboard',
      color: 'blue',
      icon: 'activity',
      grafanaUrl: 'https://snapshots.raintank.io/dashboard/snapshot/7Zyt5SKw59rDft9fk7b3HWWvp48bWoxG',
    },
  ];

  useEffect(() => {
    // Simulate connection status updates
    const interval = setInterval(() => {
      setLastSync(new Date());
    }, config.refreshInterval * 1000);

    return () => clearInterval(interval);
  }, [config.refreshInterval]);

  const handleSaveConfig = () => {
    toast.success('Configuration saved successfully');
    setShowConfig(false);
    setConnectionStatus('connecting');
    
    setTimeout(() => {
      setConnectionStatus('connected');
      toast.success('Connected to Prometheus & Grafana');
    }, 1500);
  };

  const handleRefresh = () => {
    setConnectionStatus('connecting');
    setTimeout(() => {
      setConnectionStatus('connected');
      setLastSync(new Date());
      toast.success('Dashboards refreshed');
    }, 1000);
  };

  const handleExportDashboard = (panel: DashboardPanel) => {
    const exportData = {
      dashboard: panel.title,
      metric: panel.metric,
      url: panel.grafanaUrl,
      exportedAt: new Date().toISOString(),
      config: config
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${panel.id}-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${panel.title}`);
  };

  const handleShareDashboard = (panel: DashboardPanel) => {
    navigator.clipboard.writeText(panel.grafanaUrl);
    toast.success('Dashboard URL copied to clipboard');
  };

  const handleOpenExternal = (url: string) => {
    window.open(url, '_blank');
    toast.success('Opened in new tab');
  };

  const getColorClasses = (color: string) => {
    const colors: Record<string, { bg: string; border: string; text: string; gradient: string }> = {
      cyan: {
        bg: 'bg-cyan-500/10',
        border: 'border-cyan-500/30',
        text: 'text-cyan-400',
        gradient: 'from-cyan-500/20 to-blue-600/20',
      },
      purple: {
        bg: 'bg-purple-500/10',
        border: 'border-purple-500/30',
        text: 'text-purple-400',
        gradient: 'from-purple-500/20 to-pink-600/20',
      },
      orange: {
        bg: 'bg-orange-500/10',
        border: 'border-orange-500/30',
        text: 'text-orange-400',
        gradient: 'from-orange-500/20 to-red-600/20',
      },
      yellow: {
        bg: 'bg-yellow-500/10',
        border: 'border-yellow-500/30',
        text: 'text-yellow-400',
        gradient: 'from-yellow-500/20 to-orange-600/20',
      },
      blue: {
        bg: 'bg-blue-500/10',
        border: 'border-blue-500/30',
        text: 'text-blue-400',
        gradient: 'from-blue-500/20 to-indigo-600/20',
      },
      green: {
        bg: 'bg-green-500/10',
        border: 'border-green-500/30',
        text: 'text-green-400',
        gradient: 'from-green-500/20 to-emerald-600/20',
      },
      indigo: {
        bg: 'bg-indigo-500/10',
        border: 'border-indigo-500/30',
        text: 'text-indigo-400',
        gradient: 'from-indigo-500/20 to-purple-600/20',
      },
      red: {
        bg: 'bg-red-500/10',
        border: 'border-red-500/30',
        text: 'text-red-400',
        gradient: 'from-red-500/20 to-pink-600/20',
      },
    };
    return colors[color] || colors.cyan;
  };

  const buildGrafanaUrl = (panel: DashboardPanel) => {
    return panel.grafanaUrl;
  };

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-slate-100 mb-1 text-2xl">Grafana Analytics</h2>
            <div className="flex items-center gap-3">
              <p className="text-slate-400">Real-time metrics visualization powered by Prometheus & Grafana</p>
              
              {/* Filter Context Display */}
              {(filters.dataCenter !== 'all' || filters.rack !== 'all' || filters.gpu !== 'all') && (
                <div className="flex items-center gap-2 px-3 py-1 bg-slate-800/50 border border-slate-700/30 rounded-lg">
                  <MapPin className="w-3 h-3 text-cyan-400" />
                  <span className="text-xs text-slate-400">
                    Filtered: {filters.dataCenter !== 'all' && filters.dataCenter}
                    {filters.rack !== 'all' && ` / ${filters.rack}`}
                    {filters.gpu !== 'all' && ` / ${filters.gpu}`}
                  </span>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Connection Status */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border ${
              connectionStatus === 'connected' 
                ? 'bg-green-500/10 border-green-500/30'
                : connectionStatus === 'connecting'
                ? 'bg-yellow-500/10 border-yellow-500/30'
                : 'bg-red-500/10 border-red-500/30'
            }`}>
              <div className={`w-2 h-2 rounded-full ${
                connectionStatus === 'connected' 
                  ? 'bg-green-500 animate-pulse'
                  : connectionStatus === 'connecting'
                  ? 'bg-yellow-500 animate-pulse'
                  : 'bg-red-500'
              }`}></div>
              <span className={`text-sm ${
                connectionStatus === 'connected' 
                  ? 'text-green-400'
                  : connectionStatus === 'connecting'
                  ? 'text-yellow-400'
                  : 'text-red-400'
              }`}>
                {connectionStatus === 'connected' ? 'Connected' : connectionStatus === 'connecting' ? 'Connecting...' : 'Disconnected'}
              </span>
            </div>

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl hover:from-cyan-500 hover:to-blue-500 transition-all shadow-lg"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>

            {/* Config Button */}
            <button
              onClick={() => setShowConfig(!showConfig)}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 text-slate-400 border border-slate-700/30 rounded-xl hover:bg-slate-700/50 transition-all"
            >
              <Settings className="w-4 h-4" />
              Configure
            </button>
          </div>
        </div>
      </div>

      {/* Configuration Panel */}
      {showConfig && (
        <div className="mb-6 bg-gradient-to-br from-slate-800/40 to-slate-900/40 border border-slate-700/30 rounded-2xl p-6 backdrop-blur-xl shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 rounded-xl flex items-center justify-center border border-cyan-500/30">
                <Database className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-slate-100">Prometheus & Grafana Configuration</h3>
                <p className="text-slate-400 text-sm">Configure data source connections and sync settings</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-slate-300 mb-2 text-sm">Prometheus URL</label>
              <input
                type="text"
                value={config.prometheusUrl}
                onChange={(e) => setConfig({ ...config, prometheusUrl: e.target.value })}
                className="w-full bg-slate-900/50 border border-slate-700/30 rounded-xl px-4 py-2 text-slate-100 focus:outline-none focus:border-cyan-500/50"
                placeholder="http://prometheus:9090"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-2 text-sm">Grafana URL</label>
              <input
                type="text"
                value={config.grafanaUrl}
                onChange={(e) => setConfig({ ...config, grafanaUrl: e.target.value })}
                className="w-full bg-slate-900/50 border border-slate-700/30 rounded-xl px-4 py-2 text-slate-100 focus:outline-none focus:border-cyan-500/50"
                placeholder="http://grafana:3000"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-2 text-sm">Refresh Interval (seconds)</label>
              <input
                type="number"
                value={config.refreshInterval}
                onChange={(e) => setConfig({ ...config, refreshInterval: parseInt(e.target.value) })}
                className="w-full bg-slate-900/50 border border-slate-700/30 rounded-xl px-4 py-2 text-slate-100 focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-2 text-sm">Data Retention</label>
              <input
                type="text"
                value={config.dataRetention}
                onChange={(e) => setConfig({ ...config, dataRetention: e.target.value })}
                className="w-full bg-slate-900/50 border border-slate-700/30 rounded-xl px-4 py-2 text-slate-100 focus:outline-none focus:border-cyan-500/50"
                placeholder="15d"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-2 text-sm">Scrape Interval</label>
              <input
                type="text"
                value={config.scrapeInterval}
                onChange={(e) => setConfig({ ...config, scrapeInterval: e.target.value })}
                className="w-full bg-slate-900/50 border border-slate-700/30 rounded-xl px-4 py-2 text-slate-100 focus:outline-none focus:border-cyan-500/50"
                placeholder="15s"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-slate-700/30">
            <button
              onClick={() => setShowConfig(false)}
              className="px-4 py-2 bg-slate-800/50 text-slate-400 border border-slate-700/30 rounded-xl hover:bg-slate-700/50 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveConfig}
              className="px-6 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl hover:from-cyan-500 hover:to-blue-500 transition-all shadow-lg"
            >
              Save Configuration
            </button>
          </div>
        </div>
      )}

      {/* Sync Status Bar */}
      <div className="mb-6 flex items-center justify-between p-4 bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-xl">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-green-400 animate-pulse" />
            <span className="text-slate-400 text-sm">Live Sync Active</span>
          </div>
          <div className="text-slate-500 text-sm">
            Last updated: {lastSync.toLocaleTimeString()}
          </div>
          <div className="text-slate-500 text-sm">
            Refresh: every {config.refreshInterval}s
          </div>
        </div>
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <Database className="w-4 h-4" />
          Prometheus: {config.prometheusUrl}
        </div>
      </div>

      {/* Dashboard Panels Grid */}
      {expandedPanel ? (
        // Expanded Panel View
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-slate-800/50">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 bg-gradient-to-br ${getColorClasses(dashboardPanels.find(p => p.id === expandedPanel)?.color || 'cyan').gradient} rounded-xl flex items-center justify-center border ${getColorClasses(dashboardPanels.find(p => p.id === expandedPanel)?.color || 'cyan').border}`}>
                <BarChart3 className={`w-5 h-5 ${getColorClasses(dashboardPanels.find(p => p.id === expandedPanel)?.color || 'cyan').text}`} />
              </div>
              <div>
                <h3 className="text-slate-100">{dashboardPanels.find(p => p.id === expandedPanel)?.title}</h3>
                <p className="text-slate-400 text-sm">{dashboardPanels.find(p => p.id === expandedPanel)?.description}</p>
              </div>
            </div>
            <button
              onClick={() => setExpandedPanel(null)}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 text-slate-400 border border-slate-700/30 rounded-xl hover:bg-slate-700/50 transition-all"
            >
              <Minimize2 className="w-4 h-4" />
              Collapse
            </button>
          </div>
          <div className="relative w-full h-[700px] bg-slate-950/50">
            <iframe
              src={buildGrafanaUrl(dashboardPanels.find(p => p.id === expandedPanel)!)}
              className="w-full h-full border-0"
              title={dashboardPanels.find(p => p.id === expandedPanel)?.title}
            />
            <div className="absolute top-4 right-4 z-10">
              <a
                href={config.grafanaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2 bg-slate-900/90 backdrop-blur-xl border border-slate-700/30 rounded-lg text-slate-300 hover:text-cyan-400 transition-colors text-sm"
              >
                <ExternalLink className="w-4 h-4" />
                Open in Grafana
              </a>
            </div>
          </div>
        </div>
      ) : (
        // Grid View
        <div className="grid grid-cols-1 gap-6">
          {dashboardPanels.map((panel) => {
            const colors = getColorClasses(panel.color);
            return (
              <div
                key={panel.id}
                className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl shadow-xl overflow-hidden group hover:shadow-2xl transition-all"
              >
                <div className="flex items-center justify-between p-4 border-b border-slate-800/50">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 bg-gradient-to-br ${colors.gradient} rounded-xl flex items-center justify-center border ${colors.border}`}>
                      <TrendingUp className={`w-5 h-5 ${colors.text}`} />
                    </div>
                    <div>
                      <h3 className="text-slate-100">{panel.title}</h3>
                      <p className="text-slate-500 text-xs font-mono">{panel.metric}</p>
                    </div>
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 flex items-center gap-2">
                    <button
                      onClick={() => handleExportDashboard(panel)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-slate-800/50 text-slate-400 border border-slate-700/30 rounded-lg hover:bg-slate-700/50 transition-all text-sm"
                      title="Export Dashboard"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Export
                    </button>
                    <button
                      onClick={() => handleShareDashboard(panel)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-slate-800/50 text-slate-400 border border-slate-700/30 rounded-lg hover:bg-slate-700/50 transition-all text-sm"
                      title="Copy URL"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                      </svg>
                      Share
                    </button>
                    <button
                      onClick={() => handleOpenExternal(panel.grafanaUrl)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-slate-800/50 text-slate-400 border border-slate-700/30 rounded-lg hover:bg-slate-700/50 transition-all text-sm"
                      title="Open in New Tab"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Open
                    </button>
                    <button
                      onClick={() => setExpandedPanel(panel.id)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-cyan-600/20 text-cyan-400 border border-cyan-500/30 rounded-lg hover:bg-cyan-600/30 transition-all text-sm"
                      title="Expand Dashboard"
                    >
                      <Maximize2 className="w-3 h-3" />
                      Expand
                    </button>
                  </div>
                </div>
                
                <div className="relative w-full bg-slate-950/50" style={{ minHeight: '100vh' }}>
                  <iframe
                    src={buildGrafanaUrl(panel)}
                    className="w-full border-0"
                    style={{ height: '150vh', minHeight: '1000px' }}
                    title={panel.title}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent pointer-events-none"></div>
                </div>

                <div className="p-3 bg-slate-950/30 border-t border-slate-800/50">
                  <p className="text-slate-400 text-sm">{panel.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* DCGM Metrics Reference */}
      <div className="mt-6 bg-gradient-to-br from-slate-800/20 to-slate-900/20 border border-slate-700/20 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <AlertCircle className="w-4 h-4 text-cyan-400" />
          <h4 className="text-slate-300 text-sm">DCGM Metrics Reference</h4>
        </div>
        <div className="grid grid-cols-4 gap-4 text-xs">
          <div>
            <div className="text-slate-500 mb-1">Clocks</div>
            <div className="text-slate-400 font-mono">SM_CLOCK, MEM_CLOCK</div>
          </div>
          <div>
            <div className="text-slate-500 mb-1">Temperature</div>
            <div className="text-slate-400 font-mono">GPU_TEMP, MEMORY_TEMP</div>
          </div>
          <div>
            <div className="text-slate-500 mb-1">Utilization</div>
            <div className="text-slate-400 font-mono">GPU_UTIL, MEM_COPY_UTIL</div>
          </div>
          <div>
            <div className="text-slate-500 mb-1">Errors</div>
            <div className="text-slate-400 font-mono">XID_ERRORS, ECC_ERRORS</div>
          </div>
        </div>
      </div>
    </div>
  );
}
