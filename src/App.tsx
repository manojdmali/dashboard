import { useState } from 'react';
import { useTheme } from './context/ThemeContext';
import { Dashboard } from './components/Dashboard';
import { DashboardV3 } from './components/DashboardV3';
import { DashboardV4 } from './components/DashboardV4';
import { DashboardV5 } from './components/DashboardV5';
import { GrafanaIframe } from './components/GrafanaIframe';
import { PerformanceMetrics } from './components/PerformanceMetrics';
import { ProcessList } from './components/ProcessList';
import { Settings } from './components/Settings';
import { HistoricalData } from './components/HistoricalData';
import { Alerts } from './components/Alerts';
import { AlertConfiguration } from './components/AlertConfiguration';
import { AlertLogs } from './components/AlertLogs';
import { NotificationCenter } from './components/NotificationCenter';
import { DataPipeline } from './components/DataPipeline';
import { ErrorMonitoring } from './components/ErrorMonitoring';
import { Integrations } from './components/Integrations';
import { SystemConsole } from './components/SystemConsole';
import { GlobalFilters } from './components/GlobalFilters';
import { D3GPUMonitor } from './components/D3GPUMonitor';
import { JarvisGPUMonitor } from './components/JarvisGPUMonitor';
import { GrafanaAnalytics } from './components/GrafanaAnalytics';
import { InfluxDBQueryTester } from './components/InfluxDBQueryTester';
import { Activity, TrendingUp, List, Settings as SettingsIcon, BarChart3, Bell, AlertTriangle, GitBranch, AlertOctagon, Blocks, Terminal, LineChart, Database, Maximize2, Minimize2, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Toaster } from 'sonner@2.0.3';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

type Screen = 'dashboard' | 'dashboardv3' | 'dashboardv4' | 'dashboardv5' | 'performance' | 'processes' | 'historical' | 'grafana' | 'grafana-iframe' | 'pipeline' | 'errors' | 'integrations' | 'console' | 'alerts' | 'alert-manager' | 'alert-logs' | 'settings' | 'influx-tester' | 'd3-monitor' | 'jarvis-monitor';

interface FilterState {
  dataCenter: string;
  rack: string;
  gpu: string;
}

export default function App() {
  const [activeScreen, setActiveScreen] = useState<Screen>('dashboard');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    dataCenter: 'all',
    rack: 'all',
    gpu: 'all',
  });

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    // Filters will be passed to child components as needed
  };

  const handleOpenFilters = (isOpen: boolean) => {
    setShowFilters(isOpen);
    if (isOpen) {
      setShowNotifications(false); // Close notifications when opening filters
    }
  };

  const handleOpenNotifications = (isOpen: boolean) => {
    setShowNotifications(isOpen);
    if (isOpen) {
      setShowFilters(false); // Close filters when opening notifications
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    if (!isFullscreen) {
      // Close any open popups when entering fullscreen
      setShowNotifications(false);
      setShowFilters(false);
    }
  };

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const navigation = [
    { id: 'dashboard' as Screen, label: 'Dashboard', icon: Activity },
    { id: 'd3-monitor' as Screen, label: 'D3.js 3D Monitor', icon: Sparkles },
    { id: 'jarvis-monitor' as Screen, label: 'JARVIS Monitor', icon: Activity },
    { id: 'dashboardv3' as Screen, label: 'Dashboard V3', icon: LineChart },
    { id: 'dashboardv4' as Screen, label: 'Dashboard V4 (InfluxDB)', icon: Database },
    { id: 'dashboardv5' as Screen, label: 'Dashboard V5 (InfluxDB)', icon: Activity },
    { id: 'grafana-iframe' as Screen, label: 'External Grafana', icon: Activity },
    { id: 'performance' as Screen, label: 'Performance', icon: TrendingUp },
    { id: 'processes' as Screen, label: 'Processes', icon: List },
    { id: 'historical' as Screen, label: 'Historical Data', icon: BarChart3 },
    { id: 'grafana' as Screen, label: 'Grafana Analytics', icon: LineChart },
    { id: 'influx-tester' as Screen, label: 'InfluxDB Query Tester', icon: Database },
    { id: 'pipeline' as Screen, label: 'Data Pipeline', icon: GitBranch },
    { id: 'errors' as Screen, label: 'Error Monitoring', icon: AlertOctagon },
    { id: 'integrations' as Screen, label: 'Integrations', icon: Blocks },
    { id: 'console' as Screen, label: 'System Console', icon: Terminal },
    { id: 'alerts' as Screen, label: 'Alerts', icon: AlertTriangle },
    { id: 'alert-manager' as Screen, label: 'Alert Configuration', icon: Bell },
    { id: 'alert-logs' as Screen, label: 'Alert Logs', icon: BarChart3 },
    { id: 'settings' as Screen, label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <DndProvider backend={HTML5Backend}>
      <div className={`min-h-screen transition-colors duration-300 ${isDark ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100' : 'bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 text-slate-900'}`}>
        <Toaster position="top-right" theme="dark" />
      
      {/* Global Filter Popup - Render at root level */}
      {showFilters && (
        <GlobalFilters 
          onFilterChange={handleFilterChange}
          isOpen={showFilters}
          onToggle={handleOpenFilters}
        />
      )}

      {/* Notification Center - Render at root level */}
      {showNotifications && (
        <NotificationCenter 
          onClose={() => setShowNotifications(false)}
          onClearUnread={() => setUnreadCount(0)}
        />
      )}

      <div className="flex">
        {/* Sidebar */}
        {!isFullscreen && (
          <div 
            className={`${
              sidebarCollapsed ? 'w-20' : 'w-72'
            } ${isDark ? 'bg-gradient-to-b from-slate-900/95 via-slate-900/90 to-slate-950/95 border-slate-800/50' : 'bg-gradient-to-b from-white/95 via-slate-50/90 to-slate-100/95 border-slate-300/50'} backdrop-blur-xl border-r min-h-screen shadow-2xl transition-all duration-300 ease-in-out relative z-50`}
          >
            {/* Toggle Button */}
            <button
              onClick={toggleSidebar}
              className="absolute -right-3 top-8 w-6 h-6 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg hover:shadow-cyan-500/50 transition-all z-10 border-2 border-slate-900"
              title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-3 h-3 text-white" />
              ) : (
                <ChevronLeft className="w-3 h-3 text-white" />
              )}
            </button>

            <div className={`${sidebarCollapsed ? 'p-4' : 'p-6'} transition-all duration-300`}>
              {/* Logo/Header */}
              <div className={`mb-8 ${sidebarCollapsed ? '' : ''}`}>
                <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3'} mb-2`}>
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/20 flex-shrink-0">
                    <Activity className="w-6 h-6 text-white" />
                  </div>
                  {!sidebarCollapsed && (
                    <div className="overflow-hidden">
                      <h1 className={`text-xl whitespace-nowrap ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>GPU Monitor Pro</h1>
                    </div>
                  )}
                </div>
                {!sidebarCollapsed && (
                  <p className={`text-sm ml-13 whitespace-nowrap overflow-hidden text-ellipsis ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Enterprise GPU Monitoring
                  </p>
                )}
              </div>
              
              {/* Navigation */}
              <nav className="space-y-1.5">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeScreen === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveScreen(item.id)}
                      className={`w-full flex items-center ${
                        sidebarCollapsed ? 'justify-center px-3' : 'gap-3 px-4'
                      } py-3 rounded-xl transition-all duration-200 group relative ${
                        isActive
                          ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 text-cyan-400 border border-cyan-500/30 shadow-lg shadow-cyan-500/10'
                          : isDark ? 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100 border border-transparent hover:border-slate-700/30' : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 border border-transparent hover:border-slate-300/30'
                      }`}
                      title={sidebarCollapsed ? item.label : undefined}
                    >
                      <Icon className={`${sidebarCollapsed ? 'w-6 h-6' : 'w-5 h-5'} flex-shrink-0 ${
                        isActive ? 'drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]' : ''
                      }`} />
                      {!sidebarCollapsed && (
                        <span className="text-sm whitespace-nowrap overflow-hidden text-ellipsis">
                          {item.label}
                        </span>
                      )}
                      
                      {/* Tooltip for collapsed state */}
                      {sidebarCollapsed && (
                        <div className="absolute left-full ml-2 px-3 py-2 bg-slate-800 text-slate-100 text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50 border border-slate-700 shadow-xl">
                          {item.label}
                          <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-800"></div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* System Info */}
              {!sidebarCollapsed && (
                <div className="mt-8 pt-8 border-t border-slate-800/50">
                  <div className="text-xs text-slate-500 mb-3 uppercase tracking-wider">System Info</div>
                  <div className="space-y-3">
                    <div className="bg-slate-800/30 rounded-lg p-3 border border-slate-700/30 hover:bg-slate-800/40 transition-colors">
                      <div className="text-xs text-slate-500 mb-1">GPU Type</div>
                      <div className="text-sm text-slate-100 flex items-center gap-2">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        NVIDIA RTX 4090
                      </div>
                    </div>
                    <div className="bg-slate-800/30 rounded-lg p-3 border border-slate-700/30 hover:bg-slate-800/40 transition-colors">
                      <div className="text-xs text-slate-500 mb-1">Driver</div>
                      <div className="text-sm text-cyan-400">546.33</div>
                    </div>
                    <div className="bg-slate-800/30 rounded-lg p-3 border border-slate-700/30 hover:bg-slate-800/40 transition-colors">
                      <div className="text-xs text-slate-500 mb-1">Data Center</div>
                      <div className="text-sm text-slate-100">DC1-RACK-A3</div>
                    </div>
                    <div className="bg-slate-800/30 rounded-lg p-3 border border-slate-700/30 hover:bg-slate-800/40 transition-colors">
                      <div className="text-xs text-slate-500 mb-1">Tenant ID</div>
                      <div className="text-sm text-purple-400">tenant_12345</div>
                    </div>
                    <div className="bg-slate-800/30 rounded-lg p-3 border border-slate-700/30 hover:bg-slate-800/40 transition-colors">
                      <div className="text-xs text-slate-500 mb-1">Grafana URL</div>
                      <div className="text-xs text-cyan-400 truncate" title={import.meta.env.VITE_GRAFANA_URL || 'Not configured'}>
                        {import.meta.env.VITE_GRAFANA_URL ? new URL(import.meta.env.VITE_GRAFANA_URL).hostname : 'Not configured'}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1">
          {/* Header with Notification Bell */}
          {!isFullscreen && (
            <div className={`backdrop-blur-xl border-b px-8 py-4 flex items-center justify-between transition-colors ${isDark ? 'bg-slate-900/50 border-slate-800/50' : 'bg-white/50 border-slate-300/50'}`}>
              <div className="flex items-center gap-4">
                <button
                  onClick={toggleTheme}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all border ${isDark ? 'bg-slate-800 border-slate-600 text-yellow-400 hover:bg-slate-700' : 'bg-slate-200 border-slate-400 text-slate-700 hover:bg-slate-300'}`}
                >
                  {isDark ? '☀️' : '🌙'}
                </button>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Live Monitoring Active</span>
                </div>
                <div className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>
                  Last update: {new Date().toLocaleTimeString()}
                </div>
                
                {/* Active Filter Indicator */}
                {(filters.dataCenter !== 'all' || filters.rack !== 'all' || filters.gpu !== 'all') && (
                  <div className="flex items-center gap-2 px-3 py-1 bg-cyan-500/20 border border-cyan-500/30 rounded-lg">
                    <div className="w-2 h-2 bg-cyan-500 rounded-full"></div>
                    <span className="text-xs text-cyan-400">
                      Filtered View Active
                    </span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleOpenFilters(!showFilters)}
                  className="relative p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 rounded-xl transition-colors"
                >
                  <List className="w-6 h-6" />
                </button>
                
                <div className="relative">
                  <button
                    onClick={() => handleOpenNotifications(!showNotifications)}
                    className="relative p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 rounded-xl transition-colors"
                  >
                    <Bell className="w-6 h-6" />
                    {unreadCount > 0 && (
                      <span className="absolute top-0 right-0 w-5 h-5 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs rounded-full flex items-center justify-center shadow-lg">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                </div>

                {/* Fullscreen Toggle */}
                <button
                  onClick={toggleFullscreen}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 text-slate-400 border border-slate-700/30 rounded-xl hover:bg-slate-700/50 transition-all"
                  title="Toggle Fullscreen"
                >
                  <Maximize2 className="w-4 h-4" />
                  <span className="text-sm">Fullscreen</span>
                </button>
              </div>
            </div>
          )}

          {/* Fullscreen Exit Button */}
          {isFullscreen && (
            <button
              onClick={toggleFullscreen}
              className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2 bg-slate-900/90 backdrop-blur-xl text-cyan-400 border border-cyan-500/30 rounded-xl hover:bg-slate-800/90 transition-all shadow-2xl"
              title="Exit Fullscreen"
            >
              <Minimize2 className="w-4 h-4" />
              <span className="text-sm">Exit Fullscreen</span>
            </button>
          )}

          <div className={isFullscreen ? 'p-4' : 'p-8'}>
            {activeScreen === 'dashboard' && <Dashboard filters={filters} />}
            {activeScreen === 'dashboardv3' && <DashboardV3 filters={filters} />}
            {activeScreen === 'dashboardv4' && <DashboardV4 filters={filters} />}
            {activeScreen === 'dashboardv5' && <DashboardV5 filters={filters} />}
            {activeScreen === 'grafana-iframe' && <GrafanaIframe />}
            {activeScreen === 'performance' && <PerformanceMetrics filters={filters} />}
            {activeScreen === 'processes' && <ProcessList filters={filters} />}
            {activeScreen === 'historical' && <HistoricalData filters={filters} />}
            {activeScreen === 'grafana' && <GrafanaAnalytics filters={filters} />}
            {activeScreen === 'influx-tester' && <InfluxDBQueryTester />}
            {activeScreen === 'pipeline' && <DataPipeline filters={filters} />}
            {activeScreen === 'errors' && <ErrorMonitoring filters={filters} />}
            {activeScreen === 'integrations' && <Integrations filters={filters} />}
            {activeScreen === 'console' && <SystemConsole filters={filters} />}
            {activeScreen === 'alerts' && <Alerts />}
            {activeScreen === 'alert-manager' && <AlertConfiguration />}
            {activeScreen === 'alert-logs' && <AlertLogs />}
            {activeScreen === 'd3-monitor' && <D3GPUMonitor />}
            {activeScreen === 'jarvis-monitor' && <JarvisGPUMonitor />}
            {activeScreen === 'settings' && <Settings />}
          </div>
        </div>
      </div>
      </div>
    </DndProvider>
  );
}