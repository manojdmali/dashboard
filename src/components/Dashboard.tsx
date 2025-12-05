import { useState, useEffect } from 'react';
import { Activity, Cpu, Thermometer, Zap, HardDrive, Settings, MapPin, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, RefreshCw, Plus, Eye, EyeOff, Trash2, Server, Database, X, Maximize2 } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { toast } from 'sonner@2.0.3';
import { ChartModal } from './ChartModal';
import { GPUMonitoringAPI, defaultAPIConfig, GPUMetrics, ServerMetrics } from '../services/api';

interface FilterState {
  dataCenter: string;
  rack: string;
  gpu: string;
}

interface DashboardProps {
  filters: FilterState;
}

// Prometheus/TimescaleDB compatible metric structure
interface MetricData {
  metric: {
    instance: string;
    gpu: string;
    uuid: string;
    modelName: string;
    Hostname: string;
    container?: string;
    namespace?: string;
  };
  value: [number, string]; // [timestamp, value]
}

interface TimeSeriesPoint {
  timestamp: number;
  time: string;
  // DCGM Metrics
  DCGM_FI_DEV_GPU_UTIL: number;
  DCGM_FI_DEV_FB_FREE: number;
  DCGM_FI_DEV_FB_USED: number;
  DCGM_FI_DEV_GPU_TEMP: number;
  DCGM_FI_DEV_POWER_USAGE: number;
  DCGM_FI_DEV_SM_CLOCK: number;
  DCGM_FI_DEV_MEM_CLOCK: number;
  DCGM_FI_DEV_PCIE_TX_THROUGHPUT: number;
  DCGM_FI_DEV_PCIE_RX_THROUGHPUT: number;
  DCGM_FI_DEV_ECC_DBE_VOL_TOTAL: number;
  DCGM_FI_DEV_XID_ERRORS: number;
}

interface GPUDevice {
  id: string;
  uuid: string;
  name: string;
  hostname: string;
  instance: string;
  visible: boolean;
  status: 'healthy' | 'warning' | 'critical' | 'offline';
  metrics: {
    utilization: number;
    temperature: number;
    memoryUsed: number;
    memoryTotal: number;
    power: number;
    powerLimit: number;
    smClock: number;
    memClock: number;
    fanSpeed: number;
  };
}

interface ServerNode {
  id: string;
  hostname: string;
  ipAddress: string;
  datacenter: string;
  rack: string;
  gpuCount: number;
  visible: boolean;
  status: 'online' | 'offline' | 'maintenance';
}

// Initialize API service
const apiService = new GPUMonitoringAPI(defaultAPIConfig);

export function Dashboard({ filters }: DashboardProps) {
  const [timeRange, setTimeRange] = useState<'5m' | '15m' | '1h' | '6h' | '24h'>('15m');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(5000);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [showConfig, setShowConfig] = useState(false);
  const [showAddGPU, setShowAddGPU] = useState(false);
  const [showAddServer, setShowAddServer] = useState(false);
  const [expandedChart, setExpandedChart] = useState<string | null>(null);

  // Data source configuration
  const [dataSource, setDataSource] = useState<'mock' | 'prometheus' | 'timescaledb' | 'influxdb'>('mock');
  const [prometheusUrl, setPrometheusUrl] = useState('http://localhost:9090');
  const [timescaledbConfig, setTimescaledbConfig] = useState({
    host: 'localhost',
    port: '5432',
    database: 'gpu_metrics',
    table: 'dcgm_metrics',
  });
  const [influxdbConfig, setInfluxdbConfig] = useState({
    url: 'http://localhost:8086',
    token: '',
    org: '',
    bucket: 'gpu_metrics',
  });

  // Time series data
  const [timeSeriesData, setTimeSeriesData] = useState<TimeSeriesPoint[]>([]);
  const [chartLoading, setChartLoading] = useState({
    gpuUtil: true,
    temperature: true,
    memory: true,
    power: true,
    clock: true
  });

  // Server nodes
  const [servers, setServers] = useState<ServerNode[]>([]);

  // GPU devices
  const [gpuDevices, setGpuDevices] = useState<GPUDevice[]>([]);

  // New GPU form
  const [newGPU, setNewGPU] = useState({
    name: '',
    hostname: '',
    instance: '',
    memoryTotal: 40960,
  });

  // New Server form
  const [newServer, setNewServer] = useState({
    hostname: '',
    ipAddress: '',
    datacenter: '',
    rack: '',
    gpuCount: 0,
  });

  // Initial data load
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setChartLoading({ gpuUtil: true, temperature: true, memory: true, power: true, clock: true });
        
        const [timeSeriesData, gpuData, serverData] = await Promise.all([
          apiService.fetchTimeSeriesData(timeRange),
          apiService.fetchGPUDevices(),
          apiService.fetchServers()
        ]);
        
        setTimeSeriesData(timeSeriesData);
        setGpuDevices(gpuData.map(gpu => ({ ...gpu, visible: true })));
        setServers(serverData.map(server => ({ ...server, visible: true })));
        setLastUpdate(new Date());
        
        // Simulate individual chart loading completion
        setTimeout(() => setChartLoading(prev => ({ ...prev, gpuUtil: false })), 500);
        setTimeout(() => setChartLoading(prev => ({ ...prev, temperature: false })), 700);
        setTimeout(() => setChartLoading(prev => ({ ...prev, memory: false })), 900);
        setTimeout(() => setChartLoading(prev => ({ ...prev, power: false })), 1100);
        setTimeout(() => setChartLoading(prev => ({ ...prev, clock: false })), 1300);
      } catch (error) {
        console.error('Failed to load initial data:', error);
        toast.error('Failed to load dashboard data');
        setChartLoading({ gpuUtil: false, temperature: false, memory: false, power: false, clock: false });
      }
    };
    
    loadInitialData();
  }, [timeRange]);

  // Auto refresh
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(async () => {
      try {
        const [newTimeSeriesData, newGpuData] = await Promise.all([
          apiService.fetchTimeSeriesData(timeRange),
          apiService.fetchGPUDevices()
        ]);
        
        setTimeSeriesData(newTimeSeriesData);
        setGpuDevices(prev => 
          newGpuData.map(newGpu => {
            const existingGpu = prev.find(gpu => gpu.id === newGpu.id);
            return {
              ...newGpu,
              visible: existingGpu?.visible ?? true
            };
          })
        );
        setLastUpdate(new Date());
      } catch (error) {
        console.error('Failed to refresh data:', error);
      }
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, timeRange]);

  // Calculate aggregate metrics (only visible GPUs)
  const visibleGPUs = gpuDevices.filter(g => g.visible);
  const avgGpuUtil = visibleGPUs.reduce((sum, gpu) => sum + gpu.metrics.utilization, 0) / visibleGPUs.length || 0;
  const avgTemp = visibleGPUs.reduce((sum, gpu) => sum + gpu.metrics.temperature, 0) / visibleGPUs.length || 0;
  const avgMemory = visibleGPUs.reduce((sum, gpu) => sum + (gpu.metrics.memoryUsed / gpu.metrics.memoryTotal * 100), 0) / visibleGPUs.length || 0;
  const totalPower = visibleGPUs.reduce((sum, gpu) => sum + gpu.metrics.power, 0);
  const healthyCount = visibleGPUs.filter(g => g.status === 'healthy').length;
  const warningCount = visibleGPUs.filter(g => g.status === 'warning').length;
  const criticalCount = visibleGPUs.filter(g => g.status === 'critical').length;

  const toggleGPUVisibility = (id: string) => {
    setGpuDevices(prev => prev.map(gpu => 
      gpu.id === id ? { ...gpu, visible: !gpu.visible } : gpu
    ));
    toast.success(`GPU ${gpuDevices.find(g => g.id === id)?.name} ${gpuDevices.find(g => g.id === id)?.visible ? 'hidden' : 'shown'}`);
  };

  const removeGPU = (id: string) => {
    const gpu = gpuDevices.find(g => g.id === id);
    setGpuDevices(prev => prev.filter(gpu => gpu.id !== id));
    toast.success(`GPU ${gpu?.name} removed`);
  };

  const addGPU = () => {
    if (!newGPU.name || !newGPU.hostname || !newGPU.instance) {
      toast.error('Please fill all required fields');
      return;
    }

    const gpu: GPUDevice = {
      id: `gpu-${Date.now()}`,
      uuid: `GPU-${Math.random().toString(36).substring(2, 15)}-0000-0000-0000-000000000000`,
      name: newGPU.name,
      hostname: newGPU.hostname,
      instance: newGPU.instance,
      visible: true,
      status: 'healthy',
      metrics: {
        utilization: Math.random() * 50 + 30,
        temperature: Math.random() * 10 + 65,
        memoryUsed: Math.random() * newGPU.memoryTotal * 0.5,
        memoryTotal: newGPU.memoryTotal,
        power: Math.random() * 150 + 250,
        powerLimit: 400,
        smClock: 1410,
        memClock: 1215,
        fanSpeed: Math.random() * 30 + 40,
      },
    };

    setGpuDevices(prev => [...prev, gpu]);
    setNewGPU({ name: '', hostname: '', instance: '', memoryTotal: 40960 });
    setShowAddGPU(false);
    toast.success(`GPU ${gpu.name} added successfully`);
  };

  const toggleServerVisibility = (id: string) => {
    setServers(prev => prev.map(srv => 
      srv.id === id ? { ...srv, visible: !srv.visible } : srv
    ));
    
    // Also toggle all GPUs on that server
    const server = servers.find(s => s.id === id);
    if (server) {
      setGpuDevices(prev => prev.map(gpu => 
        gpu.hostname === server.hostname ? { ...gpu, visible: !server.visible } : gpu
      ));
    }
  };

  const removeServer = (id: string) => {
    const server = servers.find(s => s.id === id);
    setServers(prev => prev.filter(srv => srv.id !== id));
    
    // Remove all GPUs on that server
    if (server) {
      setGpuDevices(prev => prev.filter(gpu => gpu.hostname !== server.hostname));
    }
    toast.success(`Server ${server?.hostname} removed`);
  };

  const addServer = () => {
    if (!newServer.hostname || !newServer.ipAddress || !newServer.datacenter || !newServer.rack) {
      toast.error('Please fill all required fields');
      return;
    }

    const server: ServerNode = {
      id: `srv-${Date.now()}`,
      hostname: newServer.hostname,
      ipAddress: newServer.ipAddress,
      datacenter: newServer.datacenter,
      rack: newServer.rack,
      gpuCount: newServer.gpuCount,
      visible: true,
      status: 'online',
    };

    setServers(prev => [...prev, server]);
    setNewServer({ hostname: '', ipAddress: '', datacenter: '', rack: '', gpuCount: 0 });
    setShowAddServer(false);
    toast.success(`Server ${server.hostname} added successfully`);
  };

  const exportPrometheusConfig = () => {
    const config = {
      scrape_configs: [
        {
          job_name: 'dcgm-exporter',
          static_configs: [
            {
              targets: servers.filter(s => s.visible).map(s => {
                const parts = s.ipAddress.split('.');
                return `${s.ipAddress}:9400`;
              }),
              labels: {
                job: 'dcgm-exporter',
                environment: 'production',
              },
            },
          ],
          scrape_interval: `${refreshInterval / 1000}s`,
          scrape_timeout: '10s',
        },
      ],
    };

    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'prometheus-dcgm-config.json';
    a.click();
    toast.success('Prometheus config exported');
  };

  const exportTimescaleDBSchema = () => {
    const schema = `
-- TimescaleDB Schema for DCGM Metrics
CREATE TABLE ${timescaledbConfig.table} (
    timestamp TIMESTAMPTZ NOT NULL,
    gpu_uuid TEXT NOT NULL,
    gpu_name TEXT,
    hostname TEXT,
    instance TEXT,
    DCGM_FI_DEV_GPU_UTIL DOUBLE PRECISION,
    DCGM_FI_DEV_FB_FREE DOUBLE PRECISION,
    DCGM_FI_DEV_FB_USED DOUBLE PRECISION,
    DCGM_FI_DEV_GPU_TEMP DOUBLE PRECISION,
    DCGM_FI_DEV_POWER_USAGE DOUBLE PRECISION,
    DCGM_FI_DEV_SM_CLOCK DOUBLE PRECISION,
    DCGM_FI_DEV_MEM_CLOCK DOUBLE PRECISION,
    DCGM_FI_DEV_PCIE_TX_THROUGHPUT DOUBLE PRECISION,
    DCGM_FI_DEV_PCIE_RX_THROUGHPUT DOUBLE PRECISION,
    DCGM_FI_DEV_ECC_DBE_VOL_TOTAL INTEGER,
    DCGM_FI_DEV_XID_ERRORS INTEGER
);

-- Create hypertable
SELECT create_hypertable('${timescaledbConfig.table}', 'timestamp');

-- Create indexes
CREATE INDEX idx_gpu_uuid ON ${timescaledbConfig.table} (gpu_uuid, timestamp DESC);
CREATE INDEX idx_hostname ON ${timescaledbConfig.table} (hostname, timestamp DESC);
CREATE INDEX idx_instance ON ${timescaledbConfig.table} (instance, timestamp DESC);

-- Sample query to fetch latest metrics
SELECT 
    timestamp,
    gpu_name,
    hostname,
    DCGM_FI_DEV_GPU_UTIL,
    DCGM_FI_DEV_GPU_TEMP,
    DCGM_FI_DEV_POWER_USAGE
FROM ${timescaledbConfig.table}
WHERE timestamp > NOW() - INTERVAL '15 minutes'
ORDER BY timestamp DESC;
`;

    const blob = new Blob([schema], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'timescaledb-schema.sql';
    a.click();
    toast.success('TimescaleDB schema exported');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-400';
      case 'warning': return 'text-yellow-400';
      case 'critical': return 'text-red-400';
      case 'offline': return 'text-slate-500';
      default: return 'text-slate-400';
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-500/10 border-green-500/30';
      case 'warning': return 'bg-yellow-500/10 border-yellow-500/30';
      case 'critical': return 'bg-red-500/10 border-red-500/30';
      case 'offline': return 'bg-slate-500/10 border-slate-500/30';
      default: return 'bg-slate-500/10 border-slate-500/30';
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 rounded-xl flex items-center justify-center border border-cyan-500/30 backdrop-blur-sm">
                <Activity className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <h2 className="text-slate-100 text-3xl font-bold">GPU Monitoring Dashboard</h2>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-green-400 text-sm font-medium">Live Monitoring Active</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <p className="text-slate-400">Data Collection Pipeline - Real-time GPU telemetry via DCGM exporter</p>
              
              {/* Data Pipeline Indicator */}
              <div className="flex items-center gap-2 px-3 py-1 bg-slate-800/50 border border-slate-700/30 rounded-lg">
                <Database className="w-3 h-3 text-cyan-400" />
                <span className="text-xs text-slate-400">
                  Pipeline: {dataSource === 'prometheus' ? 'DCGM → Prometheus' : dataSource === 'timescaledb' ? 'DCGM → TimescaleDB' : 'Mock Pipeline'}
                </span>
              </div>
              
              {/* Collection Status */}
              <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/30 rounded-lg">
                <Activity className="w-3 h-3 text-green-400 animate-pulse" />
                <span className="text-xs text-green-400">Collecting</span>
              </div>

              {/* Filter Context Display */}
              {(filters.dataCenter !== 'all' || filters.rack !== 'all' || filters.gpu !== 'all') && (
                <div className="flex items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
                  <MapPin className="w-3 h-3 text-cyan-400" />
                  <span className="text-xs text-cyan-400">
                    {filters.dataCenter !== 'all' && filters.dataCenter}
                    {filters.rack !== 'all' && ` / ${filters.rack}`}
                    {filters.gpu !== 'all' && ` / ${filters.gpu}`}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Time Range & Controls */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-800/50 border border-slate-700/30 rounded-xl p-1">
              {(['5m', '15m', '1h', '6h', '24h'] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                    timeRange === range
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>

            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${
                autoRefresh
                  ? 'bg-green-500/10 border-green-500/30 text-green-400'
                  : 'bg-slate-800/50 border-slate-700/30 text-slate-400'
              }`}
            >
              <RefreshCw className={`w-4 h-4 ${autoRefresh ? 'animate-spin' : ''}`} />
              <span className="text-sm">{autoRefresh ? 'Auto' : 'Manual'}</span>
            </button>

            <button
              onClick={() => setShowConfig(!showConfig)}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 text-slate-400 border border-slate-700/30 rounded-xl hover:bg-slate-700/50 transition-all"
            >
              <Settings className="w-4 h-4" />
              <span className="text-sm">Configure</span>
            </button>
          </div>
        </div>
      </div>

      {/* Configuration Panel */}
      {showConfig && (
        <div className="mb-6 bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl shadow-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-slate-100 text-lg">Data Collection Pipeline Configuration</h3>
            <button
              onClick={() => setShowConfig(false)}
              className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-6">
            {/* Data Source Config */}
            <div>
              <h4 className="text-slate-300 mb-4">Data Source</h4>
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-3 bg-slate-800/30 border border-slate-700/30 rounded-lg cursor-pointer hover:bg-slate-800/50 transition-colors">
                  <input
                    type="radio"
                    name="dataSource"
                    value="mock"
                    checked={dataSource === 'mock'}
                    onChange={(e) => setDataSource(e.target.value as any)}
                    className="w-4 h-4 text-cyan-500"
                  />
                  <div>
                    <div className="text-slate-100 text-sm">Mock Data</div>
                    <div className="text-slate-500 text-xs">Simulated metrics</div>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 bg-slate-800/30 border border-slate-700/30 rounded-lg cursor-pointer hover:bg-slate-800/50 transition-colors">
                  <input
                    type="radio"
                    name="dataSource"
                    value="prometheus"
                    checked={dataSource === 'prometheus'}
                    onChange={(e) => setDataSource(e.target.value as any)}
                    className="w-4 h-4 text-cyan-500"
                  />
                  <div className="flex-1">
                    <div className="text-slate-100 text-sm">Prometheus</div>
                    <input
                      type="text"
                      value={prometheusUrl}
                      onChange={(e) => setPrometheusUrl(e.target.value)}
                      placeholder="http://localhost:9090"
                      className="w-full mt-1 bg-slate-900/50 border border-slate-700/30 rounded px-2 py-1 text-xs text-slate-300"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 bg-slate-800/30 border border-slate-700/30 rounded-lg cursor-pointer hover:bg-slate-800/50 transition-colors">
                  <input
                    type="radio"
                    name="dataSource"
                    value="timescaledb"
                    checked={dataSource === 'timescaledb'}
                    onChange={(e) => setDataSource(e.target.value as any)}
                    className="w-4 h-4 text-cyan-500"
                  />
                  <div className="flex-1">
                    <div className="text-slate-100 text-sm">TimescaleDB</div>
                    <div className="text-slate-500 text-xs">PostgreSQL extension</div>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 bg-slate-800/30 border border-slate-700/30 rounded-lg cursor-pointer hover:bg-slate-800/50 transition-colors">
                  <input
                    type="radio"
                    name="dataSource"
                    value="influxdb"
                    checked={dataSource === 'influxdb'}
                    onChange={(e) => setDataSource(e.target.value as any)}
                    className="w-4 h-4 text-cyan-500"
                  />
                  <div className="flex-1">
                    <div className="text-slate-100 text-sm">InfluxDB</div>
                    <div className="text-slate-500 text-xs">Time-series database</div>
                  </div>
                </label>

                <button
                  onClick={exportPrometheusConfig}
                  className="w-full px-3 py-2 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-lg text-sm hover:bg-cyan-500/20 transition-colors"
                >
                  Export Prometheus Config
                </button>

                <button
                  onClick={exportTimescaleDBSchema}
                  className="w-full px-3 py-2 bg-purple-500/10 border border-purple-500/30 text-purple-400 rounded-lg text-sm hover:bg-purple-500/20 transition-colors"
                >
                  Export TimescaleDB Schema
                </button>

                {dataSource === 'influxdb' && (
                  <div className="mt-4 space-y-3 p-3 bg-slate-900/50 border border-slate-700/30 rounded-lg">
                    <div className="text-slate-300 text-sm mb-2">InfluxDB Configuration</div>
                    <input
                      type="text"
                      placeholder="URL (http://localhost:8086)"
                      value={influxdbConfig.url}
                      onChange={(e) => setInfluxdbConfig({...influxdbConfig, url: e.target.value})}
                      className="w-full bg-slate-800/50 border border-slate-700/30 rounded px-3 py-2 text-xs text-slate-300"
                    />
                    <input
                      type="text"
                      placeholder="Token"
                      value={influxdbConfig.token}
                      onChange={(e) => setInfluxdbConfig({...influxdbConfig, token: e.target.value})}
                      className="w-full bg-slate-800/50 border border-slate-700/30 rounded px-3 py-2 text-xs text-slate-300"
                    />
                    <input
                      type="text"
                      placeholder="Organization"
                      value={influxdbConfig.org}
                      onChange={(e) => setInfluxdbConfig({...influxdbConfig, org: e.target.value})}
                      className="w-full bg-slate-800/50 border border-slate-700/30 rounded px-3 py-2 text-xs text-slate-300"
                    />
                    <input
                      type="text"
                      placeholder="Bucket (gpu_metrics)"
                      value={influxdbConfig.bucket}
                      onChange={(e) => setInfluxdbConfig({...influxdbConfig, bucket: e.target.value})}
                      className="w-full bg-slate-800/50 border border-slate-700/30 rounded px-3 py-2 text-xs text-slate-300"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Server Management */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-slate-300">Servers ({servers.length})</h4>
                <button
                  onClick={() => setShowAddServer(true)}
                  className="p-1.5 bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg hover:bg-green-500/20 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {servers.map(server => (
                  <div key={server.id} className="flex items-center justify-between p-3 bg-slate-800/30 border border-slate-700/30 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Server className="w-4 h-4 text-slate-400" />
                      <div>
                        <div className="text-slate-100 text-sm">{server.hostname}</div>
                        <div className="text-slate-500 text-xs">{server.ipAddress} • {server.gpuCount} GPUs</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleServerVisibility(server.id)}
                        className="p-1.5 text-slate-400 hover:text-cyan-400 rounded-lg hover:bg-slate-700/50 transition-colors"
                      >
                        {server.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => removeServer(server.id)}
                        className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-700/50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* GPU Management */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-slate-300">GPUs ({gpuDevices.length})</h4>
                <button
                  onClick={() => setShowAddGPU(true)}
                  className="p-1.5 bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg hover:bg-green-500/20 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {gpuDevices.map(gpu => (
                  <div key={gpu.id} className="flex items-center justify-between p-3 bg-slate-800/30 border border-slate-700/30 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Cpu className="w-4 h-4 text-cyan-400" />
                      <div>
                        <div className="text-slate-100 text-sm">{gpu.id}</div>
                        <div className="text-slate-500 text-xs">{gpu.hostname}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleGPUVisibility(gpu.id)}
                        className="p-1.5 text-slate-400 hover:text-cyan-400 rounded-lg hover:bg-slate-700/50 transition-colors"
                      >
                        {gpu.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => removeGPU(gpu.id)}
                        className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-700/50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Refresh Interval */}
          <div className="mt-6 pt-6 border-t border-slate-800/50">
            <label className="block text-slate-300 mb-2">Refresh Interval: {refreshInterval / 1000}s</label>
            <input
              type="range"
              min="1000"
              max="30000"
              step="1000"
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
              className="w-full"
            />
          </div>
        </div>
      )}

      {/* Add GPU Modal */}
      {showAddGPU && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-slate-100 text-lg">Add New GPU</h3>
              <button
                onClick={() => setShowAddGPU(false)}
                className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-slate-400 text-sm mb-2">GPU Model</label>
                <input
                  type="text"
                  value={newGPU.name}
                  onChange={(e) => setNewGPU({ ...newGPU, name: e.target.value })}
                  placeholder="NVIDIA A100-SXM4-40GB"
                  className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-4 py-2 text-slate-100"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-sm mb-2">Hostname</label>
                <input
                  type="text"
                  value={newGPU.hostname}
                  onChange={(e) => setNewGPU({ ...newGPU, hostname: e.target.value })}
                  placeholder="gpu-node-01"
                  className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-4 py-2 text-slate-100"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-sm mb-2">Instance (IP:Port)</label>
                <input
                  type="text"
                  value={newGPU.instance}
                  onChange={(e) => setNewGPU({ ...newGPU, instance: e.target.value })}
                  placeholder="10.0.1.101:9400"
                  className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-4 py-2 text-slate-100"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-sm mb-2">Total Memory (MB)</label>
                <input
                  type="number"
                  value={newGPU.memoryTotal}
                  onChange={(e) => setNewGPU({ ...newGPU, memoryTotal: parseInt(e.target.value) })}
                  className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-4 py-2 text-slate-100"
                />
              </div>

              <button
                onClick={addGPU}
                className="w-full px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:shadow-lg hover:shadow-cyan-500/20 transition-all"
              >
                Add GPU
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Server Modal */}
      {showAddServer && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-slate-100 text-lg">Add New Server</h3>
              <button
                onClick={() => setShowAddServer(false)}
                className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-slate-400 text-sm mb-2">Hostname</label>
                <input
                  type="text"
                  value={newServer.hostname}
                  onChange={(e) => setNewServer({ ...newServer, hostname: e.target.value })}
                  placeholder="gpu-node-05"
                  className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-4 py-2 text-slate-100"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-sm mb-2">IP Address</label>
                <input
                  type="text"
                  value={newServer.ipAddress}
                  onChange={(e) => setNewServer({ ...newServer, ipAddress: e.target.value })}
                  placeholder="10.0.1.105"
                  className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-4 py-2 text-slate-100"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-sm mb-2">Data Center</label>
                <input
                  type="text"
                  value={newServer.datacenter}
                  onChange={(e) => setNewServer({ ...newServer, datacenter: e.target.value })}
                  placeholder="DC-EAST-1"
                  className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-4 py-2 text-slate-100"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-sm mb-2">Rack</label>
                <input
                  type="text"
                  value={newServer.rack}
                  onChange={(e) => setNewServer({ ...newServer, rack: e.target.value })}
                  placeholder="RACK-A1"
                  className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-4 py-2 text-slate-100"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-sm mb-2">GPU Count</label>
                <input
                  type="number"
                  value={newServer.gpuCount}
                  onChange={(e) => setNewServer({ ...newServer, gpuCount: parseInt(e.target.value) })}
                  className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-4 py-2 text-slate-100"
                />
              </div>

              <button
                onClick={addServer}
                className="w-full px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:shadow-lg hover:shadow-cyan-500/20 transition-all"
              >
                Add Server
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-6 gap-4 mb-6">
        <div className="bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-xl shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="text-slate-400 text-sm">Avg GPU Utilization</div>
            <Activity className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="text-3xl text-cyan-400 mb-1">{avgGpuUtil.toFixed(1)}%</div>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            {visibleGPUs.length} GPUs visible
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500/10 to-red-600/10 border border-orange-500/20 rounded-xl p-4 backdrop-blur-xl shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="text-slate-400 text-sm">Avg Temperature</div>
            <Thermometer className="w-5 h-5 text-orange-400" />
          </div>
          <div className="text-3xl text-orange-400 mb-1">{avgTemp.toFixed(1)}°C</div>
          <div className="flex items-center gap-1 text-xs text-green-400">
            <TrendingDown className="w-3 h-3" />
            -1.2°C from peak
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500/10 to-pink-600/10 border border-purple-500/20 rounded-xl p-4 backdrop-blur-xl shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="text-slate-400 text-sm">Avg Memory Usage</div>
            <HardDrive className="w-5 h-5 text-purple-400" />
          </div>
          <div className="text-3xl text-purple-400 mb-1">{avgMemory.toFixed(1)}%</div>
          <div className="flex items-center gap-1 text-xs text-yellow-400">
            <TrendingUp className="w-3 h-3" />
            +5.1% from baseline
          </div>
        </div>

        <div className="bg-gradient-to-br from-yellow-500/10 to-orange-600/10 border border-yellow-500/20 rounded-xl p-4 backdrop-blur-xl shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="text-slate-400 text-sm">Total Power</div>
            <Zap className="w-5 h-5 text-yellow-400" />
          </div>
          <div className="text-3xl text-yellow-400 mb-1">{(totalPower / 1000).toFixed(2)} kW</div>
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <Activity className="w-3 h-3" />
            {visibleGPUs.length} GPUs active
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/20 rounded-xl p-4 backdrop-blur-xl shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="text-slate-400 text-sm">Healthy GPUs</div>
            <CheckCircle className="w-5 h-5 text-green-400" />
          </div>
          <div className="text-3xl text-green-400 mb-1">{healthyCount}/{visibleGPUs.length}</div>
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <Activity className="w-3 h-3" />
            {visibleGPUs.length > 0 ? ((healthyCount / visibleGPUs.length) * 100).toFixed(0) : 0}% uptime
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-500/10 to-pink-600/10 border border-red-500/20 rounded-xl p-4 backdrop-blur-xl shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="text-slate-400 text-sm">Alerts</div>
            <AlertTriangle className="w-5 h-5 text-red-400" />
          </div>
          <div className="text-3xl text-red-400 mb-1">{criticalCount + warningCount}</div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-yellow-400">{warningCount} warn</span>
            <span className="text-red-400">{criticalCount} critical</span>
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* GPU Utilization Chart */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl shadow-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-slate-100 text-lg">GPU Utilization</h3>
              <p className="text-slate-400 text-sm">DCGM_FI_DEV_GPU_UTIL</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
                <span className="text-cyan-400 text-sm">Real-time</span>
              </div>
              <button
                onClick={() => setExpandedChart('gpu-util')}
                className="p-2 hover:bg-slate-800/50 rounded-lg transition-colors text-slate-400 hover:text-cyan-400"
                title="Expand Chart"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          {chartLoading.gpuUtil ? (
            <div className="w-full h-[250px] flex items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
                <div className="text-slate-400 text-sm">Loading GPU utilization data...</div>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={timeSeriesData}>
                <defs>
                  <linearGradient id="gpuGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis dataKey="time" stroke="#64748b" style={{ fontSize: '12px' }} />
                <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#94a3b8' }}
                  formatter={(value) => [Number(value).toFixed(2) + '%', 'GPU Util']}
                />
                <Area type="monotone" dataKey="DCGM_FI_DEV_GPU_UTIL" stroke="#06b6d4" fill="url(#gpuGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Temperature Chart */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl shadow-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-slate-100 text-lg">Temperature</h3>
              <p className="text-slate-400 text-sm">DCGM_FI_DEV_GPU_TEMP</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-3 py-1 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                <span className="text-orange-400 text-sm">°C</span>
              </div>
              <button
                onClick={() => setExpandedChart('temperature')}
                className="p-2 hover:bg-slate-800/50 rounded-lg transition-colors text-slate-400 hover:text-orange-400"
                title="Expand Chart"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          {chartLoading.temperature ? (
            <div className="w-full h-[250px] flex items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-orange-400 border-t-transparent rounded-full animate-spin"></div>
                <div className="text-slate-400 text-sm">Loading temperature data...</div>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis dataKey="time" stroke="#64748b" style={{ fontSize: '12px' }} />
                <YAxis stroke="#64748b" style={{ fontSize: '12px' }} domain={[60, 85]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#94a3b8' }}
                  formatter={(value) => [Number(value).toFixed(2) + '°C', 'Temperature']}
                />
                <Line type="monotone" dataKey="DCGM_FI_DEV_GPU_TEMP" stroke="#f97316" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Secondary Charts Row */}
      <div className="grid grid-cols-3 gap-6 mb-6">
        {/* Memory Utilization */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl shadow-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-slate-100">Memory Usage</h3>
              <p className="text-slate-400 text-xs">DCGM_FI_DEV_FB_USED</p>
            </div>
            <button
              onClick={() => setExpandedChart('memory')}
              className="p-2 hover:bg-slate-800/50 rounded-lg transition-colors text-slate-400 hover:text-purple-400"
              title="Expand Chart"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
          {chartLoading.memory ? (
            <div className="w-full h-[180px] flex items-center justify-center">
              <div className="flex flex-col items-center gap-2">
                <div className="w-6 h-6 border-2 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
                <div className="text-slate-400 text-xs">Loading memory data...</div>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={timeSeriesData}>
                <defs>
                  <linearGradient id="memGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis dataKey="time" stroke="#64748b" style={{ fontSize: '10px' }} />
                <YAxis stroke="#64748b" style={{ fontSize: '10px' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#94a3b8' }}
                  formatter={(value) => [Number(value).toFixed(2) + ' MB', 'Memory Used']}
                />
                <Area type="monotone" dataKey="DCGM_FI_DEV_FB_USED" stroke="#a855f7" fill="url(#memGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Power Consumption */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl shadow-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-slate-100">Power Draw</h3>
              <p className="text-slate-400 text-xs">DCGM_FI_DEV_POWER_USAGE</p>
            </div>
            <button
              onClick={() => setExpandedChart('power')}
              className="p-2 hover:bg-slate-800/50 rounded-lg transition-colors text-slate-400 hover:text-yellow-400"
              title="Expand Chart"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
          {chartLoading.power ? (
            <div className="w-full h-[180px] flex items-center justify-center">
              <div className="flex flex-col items-center gap-2">
                <div className="w-6 h-6 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
                <div className="text-slate-400 text-xs">Loading power data...</div>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={timeSeriesData.slice(-8)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis dataKey="time" stroke="#64748b" style={{ fontSize: '10px' }} />
                <YAxis stroke="#64748b" style={{ fontSize: '10px' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#94a3b8' }}
                  formatter={(value) => [Number(value).toFixed(2) + 'W', 'Power Usage']}
                />
                <Bar dataKey="DCGM_FI_DEV_POWER_USAGE" fill="#eab308" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Clock Speeds */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl shadow-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-slate-100">Clock Frequencies</h3>
              <p className="text-slate-400 text-xs">DCGM_FI_DEV_SM_CLOCK</p>
            </div>
            <button
              onClick={() => setExpandedChart('clock')}
              className="p-2 hover:bg-slate-800/50 rounded-lg transition-colors text-slate-400 hover:text-blue-400"
              title="Expand Chart"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
          {chartLoading.clock ? (
            <div className="w-full h-[180px] flex items-center justify-center">
              <div className="flex flex-col items-center gap-2">
                <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                <div className="text-slate-400 text-xs">Loading clock data...</div>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis dataKey="time" stroke="#64748b" style={{ fontSize: '10px' }} />
                <YAxis stroke="#64748b" style={{ fontSize: '10px' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#94a3b8' }}
                  formatter={(value, name) => [Number(value).toFixed(2) + ' MHz', name]}
                />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Line type="monotone" dataKey="DCGM_FI_DEV_SM_CLOCK" stroke="#3b82f6" strokeWidth={2} dot={false} name="SM Clock" />
                <Line type="monotone" dataKey="DCGM_FI_DEV_MEM_CLOCK" stroke="#10b981" strokeWidth={2} dot={false} name="Mem Clock" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* GPU Devices Table */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl shadow-xl overflow-hidden">
        <div className="p-6 border-b border-slate-800/50">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-slate-100 text-lg">GPU Devices</h3>
              <p className="text-slate-400 text-sm">Real-time monitoring of {visibleGPUs.length} GPU devices</p>
            </div>
            <div className="text-xs text-slate-500">
              Last updated: {lastUpdate.toLocaleTimeString()}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-950/50">
              <tr className="border-b border-slate-800/50">
                <th className="text-left py-4 px-6 text-slate-400 text-sm">Device</th>
                <th className="text-left py-4 px-6 text-slate-400 text-sm">Instance</th>
                <th className="text-left py-4 px-6 text-slate-400 text-sm">Status</th>
                <th className="text-right py-4 px-6 text-slate-400 text-sm">GPU Util</th>
                <th className="text-right py-4 px-6 text-slate-400 text-sm">Memory</th>
                <th className="text-right py-4 px-6 text-slate-400 text-sm">Temp</th>
                <th className="text-right py-4 px-6 text-slate-400 text-sm">Power</th>
                <th className="text-center py-4 px-6 text-slate-400 text-sm">Performance</th>
              </tr>
            </thead>
            <tbody>
              {visibleGPUs.map((gpu, index) => (
                <tr 
                  key={gpu.id} 
                  className="border-b border-slate-800/30 hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 rounded-lg flex items-center justify-center border border-cyan-500/30">
                        <Cpu className="w-5 h-5 text-cyan-400" />
                      </div>
                      <div>
                        <div className="text-slate-100">{gpu.name}</div>
                        <div className="text-slate-500 text-xs">{gpu.uuid.substring(0, 24)}...</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-slate-300 text-sm">{gpu.hostname}</div>
                    <div className="text-slate-500 text-xs">{gpu.instance}</div>
                  </td>
                  <td className="py-4 px-6">
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg border ${getStatusBg(gpu.status)}`}>
                      <div className={`w-2 h-2 rounded-full ${gpu.status === 'healthy' ? 'bg-green-500' : gpu.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                      <span className={`text-sm capitalize ${getStatusColor(gpu.status)}`}>
                        {gpu.status}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="text-cyan-400">{gpu.metrics.utilization.toFixed(1)}%</div>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="text-purple-400">{((gpu.metrics.memoryUsed / gpu.metrics.memoryTotal) * 100).toFixed(1)}%</div>
                    <div className="text-slate-500 text-xs">{(gpu.metrics.memoryUsed / 1024).toFixed(1)} / {(gpu.metrics.memoryTotal / 1024).toFixed(0)} GB</div>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className={gpu.metrics.temperature > 80 ? 'text-red-400' : gpu.metrics.temperature > 75 ? 'text-yellow-400' : 'text-orange-400'}>
                      {gpu.metrics.temperature.toFixed(1)}°C
                    </div>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="text-yellow-400">{gpu.metrics.power.toFixed(0)}W</div>
                    <div className="text-slate-500 text-xs">/ {gpu.metrics.powerLimit}W</div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-24 bg-slate-800/50 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all ${
                            gpu.metrics.utilization > 80 ? 'bg-gradient-to-r from-green-500 to-yellow-500' :
                            gpu.metrics.utilization > 50 ? 'bg-gradient-to-r from-cyan-500 to-blue-500' :
                            'bg-gradient-to-r from-slate-500 to-slate-600'
                          }`}
                          style={{ width: `${gpu.metrics.utilization}%` }}
                        ></div>
                      </div>
                      <span className="text-slate-400 text-xs w-12 text-right">{gpu.metrics.utilization.toFixed(0)}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Chart Modals */}
      <ChartModal
        isOpen={expandedChart === 'gpu-util'}
        onClose={() => setExpandedChart(null)}
        title="GPU Utilization"
        subtitle="DCGM_FI_DEV_GPU_UTIL"
        badge={
          <div className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
            <span className="text-cyan-400 text-sm">Real-time</span>
          </div>
        }
      >
        <ResponsiveContainer width="100%" height={500}>
          <AreaChart data={timeSeriesData}>
            <defs>
              <linearGradient id="gpuGradientExpanded" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
            <XAxis dataKey="time" stroke="#64748b" />
            <YAxis stroke="#64748b" />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Area type="monotone" dataKey="DCGM_FI_DEV_GPU_UTIL" stroke="#06b6d4" fill="url(#gpuGradientExpanded)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartModal>

      <ChartModal
        isOpen={expandedChart === 'temperature'}
        onClose={() => setExpandedChart(null)}
        title="Temperature"
        subtitle="DCGM_FI_DEV_GPU_TEMP"
        badge={
          <div className="px-3 py-1 bg-orange-500/10 border border-orange-500/30 rounded-lg">
            <span className="text-orange-400 text-sm">°C</span>
          </div>
        }
      >
        <ResponsiveContainer width="100%" height={500}>
          <LineChart data={timeSeriesData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
            <XAxis dataKey="time" stroke="#64748b" />
            <YAxis stroke="#64748b" domain={[60, 85]} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Line type="monotone" dataKey="DCGM_FI_DEV_GPU_TEMP" stroke="#f97316" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartModal>

      <ChartModal
        isOpen={expandedChart === 'memory'}
        onClose={() => setExpandedChart(null)}
        title="Memory Usage"
        subtitle="DCGM_FI_DEV_FB_USED"
      >
        <ResponsiveContainer width="100%" height={500}>
          <AreaChart data={timeSeriesData}>
            <defs>
              <linearGradient id="memGradientExpanded" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
            <XAxis dataKey="time" stroke="#64748b" />
            <YAxis stroke="#64748b" />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Area type="monotone" dataKey="DCGM_FI_DEV_FB_USED" stroke="#a855f7" fill="url(#memGradientExpanded)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartModal>

      <ChartModal
        isOpen={expandedChart === 'power'}
        onClose={() => setExpandedChart(null)}
        title="Power Draw"
        subtitle="DCGM_FI_DEV_POWER_USAGE"
      >
        <ResponsiveContainer width="100%" height={500}>
          <BarChart data={timeSeriesData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
            <XAxis dataKey="time" stroke="#64748b" />
            <YAxis stroke="#64748b" />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Bar dataKey="DCGM_FI_DEV_POWER_USAGE" fill="#eab308" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartModal>

      <ChartModal
        isOpen={expandedChart === 'clock'}
        onClose={() => setExpandedChart(null)}
        title="Clock Frequencies"
        subtitle="DCGM_FI_DEV_SM_CLOCK"
      >
        <ResponsiveContainer width="100%" height={500}>
          <LineChart data={timeSeriesData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
            <XAxis dataKey="time" stroke="#64748b" />
            <YAxis stroke="#64748b" />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Legend />
            <Line type="monotone" dataKey="DCGM_FI_DEV_SM_CLOCK" stroke="#3b82f6" strokeWidth={2} dot={false} name="SM Clock" />
            <Line type="monotone" dataKey="DCGM_FI_DEV_MEM_CLOCK" stroke="#10b981" strokeWidth={2} dot={false} name="Mem Clock" />
          </LineChart>
        </ResponsiveContainer>
      </ChartModal>
    </div>
  );
}