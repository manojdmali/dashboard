import { useState, useEffect } from 'react';
import { Activity, Cpu, Thermometer, Zap, HardDrive, RefreshCw, CheckCircle, AlertTriangle, Download } from 'lucide-react';
import Plotly from 'plotly.js-dist-min';
import createPlotlyComponent from 'react-plotly.js/factory';
import { GPUMonitoringAPI, defaultAPIConfig, defaultInfluxDBConfig } from '../services/api';

const Plot = createPlotlyComponent(Plotly);

interface FilterState {
  dataCenter: string;
  rack: string;
  gpu: string;
}

interface DashboardProps {
  filters: FilterState;
}

const api = new GPUMonitoringAPI(defaultAPIConfig, defaultInfluxDBConfig);

export function DashboardV5({ filters }: DashboardProps) {
  const [timeRange, setTimeRange] = useState<'5m' | '15m' | '1h' | '6h' | '24h'>('15m');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [timeSeriesData, setTimeSeriesData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Prefilled options
  const hosts = ['ESDS-70-H100-Node-1', 'ESDS-70-H100-Node-2', 'ESDS-70-H100-Node-3'];
  const gpus = ['0', '1', '2', '3', '4', '5', '6', '7'];
  
  const [hostFilter, setHostFilter] = useState(hosts[0]);
  const [gpuFilter, setGpuFilter] = useState(gpus[0]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const influxFilters: any = {};
        if (gpuFilter) influxFilters.gpu = gpuFilter;
        if (hostFilter) influxFilters.host = hostFilter;
        
        console.log('Fetching data with filters:', { timeRange, host: hostFilter, gpu: gpuFilter });
        const data = await api.fetchTimeSeriesData(timeRange, influxFilters);
        console.log('Received data points:', data.length);
        console.log('Latest data point:', data[data.length - 1]);
        setTimeSeriesData(data);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    if (autoRefresh) {
      const interval = setInterval(fetchData, 5000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh, timeRange, gpuFilter, hostFilter]);

  const latestData = timeSeriesData.length > 0 ? timeSeriesData[timeSeriesData.length - 1] : {};
  const avgGpuUtil = latestData?.utilization_gpu || 0;
  const avgTemp = latestData?.temperature_gpu || 0;
  const avgMemory = latestData?.memory_used ? ((latestData.memory_used / 80000) * 100) : 0;
  const totalPower = latestData?.power_draw || 0;

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 rounded-xl flex items-center justify-center border border-cyan-500/30">
                <Activity className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <h2 className="text-slate-100 text-3xl font-bold">GPU Dashboard V5 (InfluxDB)</h2>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-green-400 text-sm font-medium">InfluxDB Connected</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* InfluxDB Filters */}
            <div className="flex items-center gap-2">
              <select
                value={hostFilter}
                onChange={(e) => setHostFilter(e.target.value)}
                className="px-3 py-2 bg-slate-800/50 border border-slate-700/30 rounded-lg text-sm text-slate-100 focus:border-cyan-500 focus:outline-none w-48"
                style={{ colorScheme: 'dark' }}
              >
                {hosts.map(host => (
                  <option key={host} value={host}>{host}</option>
                ))}
              </select>
              
              <select
                value={gpuFilter}
                onChange={(e) => setGpuFilter(e.target.value)}
                className="px-3 py-2 bg-slate-800/50 border border-slate-700/30 rounded-lg text-sm text-slate-100 focus:border-cyan-500 focus:outline-none w-96"
                style={{ colorScheme: 'dark' }}
              >
                {gpus.map(gpu => (
                  <option key={gpu} value={gpu}>{gpu}</option>
                ))}
              </select>
            </div>
            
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
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/20 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-slate-400 text-sm">GPU Utilization</div>
            <Activity className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="text-3xl text-cyan-400 mb-1">{avgGpuUtil.toFixed(1)}%</div>
        </div>

        <div className="bg-gradient-to-br from-orange-500/10 to-red-600/10 border border-orange-500/20 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-slate-400 text-sm">Temperature</div>
            <Thermometer className="w-5 h-5 text-orange-400" />
          </div>
          <div className="text-3xl text-orange-400 mb-1">{avgTemp.toFixed(1)}°C</div>
        </div>

        <div className="bg-gradient-to-br from-purple-500/10 to-pink-600/10 border border-purple-500/20 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-slate-400 text-sm">Memory Usage</div>
            <HardDrive className="w-5 h-5 text-purple-400" />
          </div>
          <div className="text-3xl text-purple-400 mb-1">{avgMemory.toFixed(1)}%</div>
        </div>

        <div className="bg-gradient-to-br from-yellow-500/10 to-orange-600/10 border border-yellow-500/20 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-slate-400 text-sm">Power Draw</div>
            <Zap className="w-5 h-5 text-yellow-400" />
          </div>
          <div className="text-3xl text-yellow-400 mb-1">{totalPower.toFixed(0)}W</div>
        </div>
      </div>

      {/* Charts - Full Width with Advanced Features */}
      <div className="space-y-6">
        {/* Memory Free */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6">
          <h3 className="text-slate-100 text-lg mb-4">Memory Free (MB)</h3>
          {loading ? (
            <div className="w-full h-[400px] flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-green-400 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <Plot
              data={[{
                x: timeSeriesData.map(d => new Date(d.timestamp * 1000)),
                y: timeSeriesData.map(d => d.memory_free || 0),
                type: 'scatter',
                mode: 'lines',
                fill: 'tozeroy',
                line: { color: '#10b981', width: 2 },
                fillcolor: 'rgba(16, 185, 129, 0.2)',
                name: 'Memory Free'
              }]}
              layout={{
                autosize: true,
                height: 400,
                paper_bgcolor: 'transparent',
                plot_bgcolor: 'transparent',
                font: { color: '#94a3b8' },
                xaxis: { gridcolor: '#334155', showgrid: true },
                yaxis: { gridcolor: '#334155', showgrid: true, title: 'Memory (MB)' },
                margin: { l: 60, r: 40, t: 20, b: 60 },
                hovermode: 'x unified'
              }}
              config={{
                displayModeBar: true,
                displaylogo: false,
                toImageButtonOptions: { format: 'png', filename: 'gpu_memory_free' }
              }}
              style={{ width: '100%' }}
            />
          )}
        </div>

        {/* GPU Utilization */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6">
          <h3 className="text-slate-100 text-lg mb-4">GPU Utilization (%)</h3>
          {loading ? (
            <div className="w-full h-[400px] flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <Plot
              data={[{
                x: timeSeriesData.map(d => new Date(d.timestamp * 1000)),
                y: timeSeriesData.map(d => d.utilization_gpu || 0),
                type: 'scatter',
                mode: 'lines',
                fill: 'tozeroy',
                line: { color: '#06b6d4', width: 2 },
                fillcolor: 'rgba(6, 182, 212, 0.2)',
                name: 'GPU Utilization'
              }]}
              layout={{
                autosize: true,
                height: 400,
                paper_bgcolor: 'transparent',
                plot_bgcolor: 'transparent',
                font: { color: '#94a3b8' },
                xaxis: { gridcolor: '#334155', showgrid: true },
                yaxis: { gridcolor: '#334155', showgrid: true, title: 'Utilization (%)' },
                margin: { l: 60, r: 40, t: 20, b: 60 },
                hovermode: 'x unified'
              }}
              config={{
                displayModeBar: true,
                displaylogo: false,
                modeBarButtonsToAdd: ['pan2d', 'select2d', 'lasso2d'],
                toImageButtonOptions: { format: 'png', filename: 'gpu_utilization' }
              }}
              style={{ width: '100%' }}
            />
          )}
        </div>

        {/* Temperature */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6">
          <h3 className="text-slate-100 text-lg mb-4">GPU Temperature (°C)</h3>
          {loading ? (
            <div className="w-full h-[400px] flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-orange-400 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <Plot
              data={[{
                x: timeSeriesData.map(d => new Date(d.timestamp * 1000)),
                y: timeSeriesData.map(d => d.temperature_gpu || 0),
                type: 'scatter',
                mode: 'lines',
                line: { color: '#f97316', width: 2 },
                name: 'Temperature'
              }]}
              layout={{
                autosize: true,
                height: 400,
                paper_bgcolor: 'transparent',
                plot_bgcolor: 'transparent',
                font: { color: '#94a3b8' },
                xaxis: { gridcolor: '#334155', showgrid: true },
                yaxis: { gridcolor: '#334155', showgrid: true, title: 'Temperature (°C)' },
                margin: { l: 60, r: 40, t: 20, b: 60 },
                hovermode: 'x unified'
              }}
              config={{
                displayModeBar: true,
                displaylogo: false,
                toImageButtonOptions: { format: 'png', filename: 'gpu_temperature' }
              }}
              style={{ width: '100%' }}
            />
          )}
        </div>

        {/* Memory Usage */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6">
          <h3 className="text-slate-100 text-lg mb-4">Memory Usage (MB)</h3>
          {loading ? (
            <div className="w-full h-[400px] flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <Plot
              data={[{
                x: timeSeriesData.map(d => new Date(d.timestamp * 1000)),
                y: timeSeriesData.map(d => d.memory_used || 0),
                type: 'scatter',
                mode: 'lines',
                fill: 'tozeroy',
                line: { color: '#a855f7', width: 2 },
                fillcolor: 'rgba(168, 85, 247, 0.2)',
                name: 'Memory Used'
              }]}
              layout={{
                autosize: true,
                height: 400,
                paper_bgcolor: 'transparent',
                plot_bgcolor: 'transparent',
                font: { color: '#94a3b8' },
                xaxis: { gridcolor: '#334155', showgrid: true },
                yaxis: { gridcolor: '#334155', showgrid: true, title: 'Memory (MB)' },
                margin: { l: 60, r: 40, t: 20, b: 60 },
                hovermode: 'x unified'
              }}
              config={{
                displayModeBar: true,
                displaylogo: false,
                toImageButtonOptions: { format: 'png', filename: 'gpu_memory' }
              }}
              style={{ width: '100%' }}
            />
          )}
        </div>

        {/* Power Draw */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6">
          <h3 className="text-slate-100 text-lg mb-4">Power Draw (W)</h3>
          {loading ? (
            <div className="w-full h-[400px] flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <Plot
              data={[{
                x: timeSeriesData.map(d => new Date(d.timestamp * 1000)),
                y: timeSeriesData.map(d => d.power_draw || 0),
                type: 'bar',
                marker: { color: '#eab308' },
                name: 'Power Draw'
              }]}
              layout={{
                autosize: true,
                height: 400,
                paper_bgcolor: 'transparent',
                plot_bgcolor: 'transparent',
                font: { color: '#94a3b8' },
                xaxis: { gridcolor: '#334155', showgrid: true },
                yaxis: { gridcolor: '#334155', showgrid: true, title: 'Power (W)' },
                margin: { l: 60, r: 40, t: 20, b: 60 },
                hovermode: 'x unified'
              }}
              config={{
                displayModeBar: true,
                displaylogo: false,
                toImageButtonOptions: { format: 'png', filename: 'gpu_power' }
              }}
              style={{ width: '100%' }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
