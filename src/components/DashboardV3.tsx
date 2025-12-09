import React, { useState, useEffect } from 'react';
import { Activity, Settings, Plus, Maximize2, Minimize2, RefreshCw, Clock, Filter, Edit3, Copy, Trash2, Download, Share2, Eye, EyeOff, MoreVertical, ChevronDown, ChevronUp, BarChart3, PieChart, TrendingUp, Gauge, Table, Zap } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart as RechartsPieChart, Pie, Cell, RadialBarChart, RadialBar, ScatterChart, Scatter, ComposedChart } from 'recharts';
import { GPUMonitoringAPI, defaultAPIConfig, defaultInfluxDBConfig } from '../services/api';

interface Panel {
  id: string;
  title: string;
  type: 'timeseries' | 'stat' | 'gauge' | 'table' | 'piechart' | 'barchart' | 'heatmap' | 'histogram' | 'candlestick' | 'logs';
  targets: string[];
  gridPos: { x: number; y: number; w: number; h: number };
  options: {
    legend: { displayMode: string; placement: string; values: string[] };
    tooltip: { mode: string; sort: string };
    displayMode: string;
    orientation: string;
    graphStyle: string;
    fillOpacity: number;
    pointSize: number;
    lineWidth: number;
    stacking: string;
    nullValue: string;
  };
  fieldConfig: {
    defaults: {
      color: { mode: string; fixedColor?: string; scheme?: string };
      unit: string;
      min?: number;
      max?: number;
      decimals?: number;
      thresholds: { steps: Array<{ color: string; value: number }> };
      mappings: Array<{ type: string; options: any }>;
    };
    overrides: Array<{ matcher: any; properties: any }>;
  };
  transformations: Array<{ id: string; options: any }>;
  alert?: {
    conditions: Array<{ query: string; reducer: string; type: string; evaluator: any }>;
    executionErrorState: string;
    frequency: string;
    handler: number;
    name: string;
    noDataState: string;
  };
}

const GrafanaPanel = ({ panel, data, onEdit, onDuplicate, onDelete, filters, setFilters }: { 
  panel: Panel; 
  data: any[]; 
  onEdit: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  filters: any; 
  setFilters: any;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return '';
    const date = typeof timestamp === 'string' ? new Date(timestamp) : new Date(timestamp * 1000);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const formatTooltipDate = (timestamp: any) => {
    if (!timestamp) return '';
    const date = typeof timestamp === 'string' ? new Date(timestamp) : new Date(timestamp * 1000);
    return date.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
  };

  const renderVisualization = () => {
    const chartData = data.slice(-200).map(d => ({
      ...d,
      timestamp: d.timestamp || d.time,
      utilization_gpu: Number(d.utilization_gpu) || 0,
      temperature_gpu: Number(d.temperature_gpu) || 0,
      power_draw: Number(d.power_draw) || 0,
      memory_used: Number(d.memory_used) || 0
    }));
    
    switch (panel.type) {
      case 'timeseries':
        if (panel.options.graphStyle === 'area') {
          return (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                <XAxis 
                  dataKey="timestamp" 
                  stroke="#8c8c8c" 
                  fontSize={12}
                  tickFormatter={formatTimestamp}
                  angle={-15}
                  textAnchor="end"
                  height={60}
                />
                <YAxis stroke="#8c8c8c" fontSize={12} width={60} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1f1f1f', 
                    border: '1px solid #404040', 
                    borderRadius: '6px',
                    fontSize: '13px',
                    padding: '10px'
                  }}
                  labelFormatter={formatTooltipDate}
                  formatter={(value: any, name: string) => [
                    `${Number(value).toFixed(panel.fieldConfig.defaults.decimals || 2)} ${panel.fieldConfig.defaults.unit}`,
                    name.replace('utilization_gpu', 'GPU Utilization').replace('temperature_gpu', 'Temperature').replace('power_draw', 'Power').replace('memory_used', 'Memory')
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '13px' }} />
                {panel.targets.map((target, index) => (
                  <Area
                    key={target}
                    type="monotone"
                    dataKey={target}
                    stroke={getTargetColor(target, index)}
                    fill={getTargetColor(target, index)}
                    fillOpacity={panel.options.fillOpacity || 0.3}
                    strokeWidth={panel.options.lineWidth || 2}
                    name={target.replace('utilization_gpu', 'GPU Utilization').replace('temperature_gpu', 'Temperature').replace('power_draw', 'Power').replace('memory_used', 'Memory')}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          );
        } else if (panel.options.graphStyle === 'bars') {
          return (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                <XAxis 
                  dataKey="timestamp" 
                  stroke="#8c8c8c" 
                  fontSize={12}
                  tickFormatter={formatTimestamp}
                  angle={-15}
                  textAnchor="end"
                  height={60}
                />
                <YAxis stroke="#8c8c8c" fontSize={12} width={60} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1f1f1f', 
                    border: '1px solid #404040', 
                    borderRadius: '6px',
                    fontSize: '13px',
                    padding: '10px'
                  }}
                  labelFormatter={formatTooltipDate}
                  formatter={(value: any, name: string) => [
                    `${Number(value).toFixed(panel.fieldConfig.defaults.decimals || 2)} ${panel.fieldConfig.defaults.unit}`,
                    name.replace('utilization_gpu', 'GPU Utilization').replace('temperature_gpu', 'Temperature').replace('power_draw', 'Power').replace('memory_used', 'Memory')
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '13px' }} />
                {panel.targets.map((target, index) => (
                  <Bar
                    key={target}
                    dataKey={target}
                    fill={getTargetColor(target, index)}
                    name={target.replace('utilization_gpu', 'GPU Utilization').replace('temperature_gpu', 'Temperature').replace('power_draw', 'Power').replace('memory_used', 'Memory')}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          );
        } else {
          return (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                <XAxis 
                  dataKey="timestamp" 
                  stroke="#8c8c8c" 
                  fontSize={12}
                  tickFormatter={formatTimestamp}
                  angle={-15}
                  textAnchor="end"
                  height={60}
                />
                <YAxis stroke="#8c8c8c" fontSize={12} width={60} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1f1f1f', 
                    border: '1px solid #404040', 
                    borderRadius: '6px',
                    fontSize: '13px',
                    padding: '10px'
                  }}
                  labelFormatter={formatTooltipDate}
                  formatter={(value: any, name: string) => [
                    `${Number(value).toFixed(panel.fieldConfig.defaults.decimals || 2)} ${panel.fieldConfig.defaults.unit}`,
                    name.replace('utilization_gpu', 'GPU Utilization').replace('temperature_gpu', 'Temperature').replace('power_draw', 'Power').replace('memory_used', 'Memory')
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '13px' }} />
                {panel.targets.map((target, index) => (
                  <Line
                    key={target}
                    type="monotone"
                    dataKey={target}
                    stroke={getTargetColor(target, index)}
                    strokeWidth={panel.options.lineWidth || 2}
                    dot={false}
                    name={target.replace('utilization_gpu', 'GPU Utilization').replace('temperature_gpu', 'Temperature').replace('power_draw', 'Power').replace('memory_used', 'Memory')}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          );
        }
        break;
      
      case 'stat':
        const latestValue = data[data.length - 1]?.[panel.targets[0]] || 0;
        const prevValue = data[data.length - 2]?.[panel.targets[0]] || 0;
        const change = latestValue - prevValue;
        const changePercent = prevValue !== 0 ? ((change / prevValue) * 100) : 0;
        
        return (
          <div className="flex flex-col items-center justify-center h-full p-4">
            <div className="text-5xl font-bold text-white mb-2">
              {Number(latestValue).toFixed(panel.fieldConfig.defaults.decimals || 1)}
            </div>
            <div className="text-sm text-gray-400 mb-2">
              {panel.fieldConfig.defaults.unit}
            </div>
            <div className={`text-sm flex items-center gap-1 ${
              change >= 0 ? 'text-green-400' : 'text-red-400'
            }`}>
              <span>{change >= 0 ? '↗' : '↘'}</span>
              <span>{Math.abs(changePercent).toFixed(1)}%</span>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {panel.targets[0].replace('DCGM_FI_DEV_', '').replace('_', ' ')}
            </div>
          </div>
        );
      
      case 'gauge':
        const gaugeValue = data[data.length - 1]?.[panel.targets[0]] || 0;
        const min = panel.fieldConfig.defaults.min || 0;
        const max = panel.fieldConfig.defaults.max || 100;
        const percentage = ((gaugeValue - min) / (max - min)) * 100;
        const displayValue = panel.fieldConfig.defaults.unit === 'MB' ? (gaugeValue / 1024).toFixed(1) : gaugeValue.toFixed(panel.fieldConfig.defaults.decimals || 1);
        const displayUnit = panel.fieldConfig.defaults.unit === 'MB' ? 'GB' : panel.fieldConfig.defaults.unit;
        
        return (
          <div className="flex flex-col items-center justify-center h-full p-2">
            <div className="relative w-full max-w-32 aspect-square">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  stroke="#2a2a2a"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  stroke={getThresholdColor(gaugeValue, panel.fieldConfig.defaults.thresholds)}
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={`${(percentage / 100) * 314.16} 314.16`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-lg sm:text-xl font-bold text-white">
                  {displayValue}
                </div>
                <div className="text-xs text-gray-400">
                  {displayUnit}
                </div>
                <div className="text-xs text-gray-500">
                  {percentage.toFixed(0)}%
                </div>
              </div>
            </div>
            <div className="text-xs text-gray-400 mt-1 text-center">
              {panel.targets[0].replace('DCGM_FI_DEV_', '').replace('_', ' ')}
            </div>
          </div>
        );
      
      case 'piechart':
        const pieData = panel.targets.map((target, index) => ({
          name: target.replace('DCGM_FI_DEV_', '').replace('_', ' '),
          value: data[data.length - 1]?.[target] || 0,
          fill: getTargetColor(target, index)
        }));
        
        return (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsPieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </RechartsPieChart>
          </ResponsiveContainer>
        );
      
      case 'table':
        const latestData = data[data.length - 1] || {};
        const gpuDevices = [
          {
            device: 'GPU-0',
            instance: '10.0.1.101:9400',
            status: 'Healthy',
            gpuUtil: latestData.utilization_gpu || 0,
            memory: `${((latestData.memory_used || 0) / 1024).toFixed(1)}GB / 80GB`,
            temp: latestData.temperature_gpu || 0,
            power: latestData.power_draw || 0,
            performance: latestData.utilization_gpu > 80 ? 'High' : latestData.utilization_gpu > 50 ? 'Medium' : 'Low'
          },
          {
            device: 'GPU-1',
            instance: '10.0.1.102:9400',
            status: 'Healthy',
            gpuUtil: (latestData.utilization_gpu || 0) * 0.85,
            memory: `${(((latestData.memory_used || 0) * 0.9) / 1024).toFixed(1)}GB / 80GB`,
            temp: (latestData.temperature_gpu || 0) - 3,
            power: (latestData.power_draw || 0) * 0.92,
            performance: (latestData.utilization_gpu || 0) * 0.85 > 80 ? 'High' : (latestData.utilization_gpu || 0) * 0.85 > 50 ? 'Medium' : 'Low'
          }
        ];
        
        return (
          <div className="h-full overflow-auto">
            <div className="mb-3 text-sm text-gray-400 flex justify-between">
              <span>Real-time monitoring • Last updated: {new Date().toLocaleTimeString()}</span>
              <span>{gpuDevices.length} devices</span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700 bg-gray-800">
                  <th className="text-left py-3 px-2 text-gray-300 font-medium">Device</th>
                  <th className="text-left py-3 px-2 text-gray-300 font-medium">Instance</th>
                  <th className="text-left py-3 px-2 text-gray-300 font-medium">Status</th>
                  <th className="text-left py-3 px-2 text-gray-300 font-medium">GPU Util</th>
                  <th className="text-left py-3 px-2 text-gray-300 font-medium">Memory</th>
                  <th className="text-left py-3 px-2 text-gray-300 font-medium">Temp</th>
                  <th className="text-left py-3 px-2 text-gray-300 font-medium">Power</th>
                  <th className="text-left py-3 px-2 text-gray-300 font-medium">Performance</th>
                </tr>
              </thead>
              <tbody>
                {gpuDevices.map((gpu, index) => (
                  <tr key={index} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                    <td className="py-3 px-2 text-white font-medium">{gpu.device}</td>
                    <td className="py-3 px-2 text-gray-300">{gpu.instance}</td>
                    <td className="py-3 px-2">
                      <span className="px-2 py-1 bg-green-600 text-green-100 text-xs rounded-full">
                        {gpu.status}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-white">{gpu.gpuUtil.toFixed(1)}%</td>
                    <td className="py-3 px-2 text-white">{gpu.memory}</td>
                    <td className="py-3 px-2 text-white">{gpu.temp.toFixed(1)}°C</td>
                    <td className="py-3 px-2 text-white">{gpu.power.toFixed(0)}W</td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        gpu.performance === 'High' ? 'bg-red-600 text-red-100' :
                        gpu.performance === 'Medium' ? 'bg-yellow-600 text-yellow-100' :
                        'bg-green-600 text-green-100'
                      }`}>
                        {gpu.performance}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      
      case 'heatmap':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-4xl mb-4">🔥</div>
              <div className="text-gray-400">Heatmap Visualization</div>
              <div className="text-sm text-gray-500 mt-2">Coming Soon</div>
            </div>
          </div>
        );
      
      default:
        return <div className="flex items-center justify-center h-full text-gray-500">Select a visualization type</div>;
    }
  };

  const getTargetColor = (target: string, index: number) => {
    const colors = ['#73BF69', '#F2CC0C', '#FF9830', '#E02F44', '#C0D8FF', '#B877D9', '#56A64B', '#F2495C', '#FF9830', '#B877D9'];
    if (target.includes('GPU_UTIL')) return '#73BF69';
    if (target.includes('TEMP')) return '#FF9830';
    if (target.includes('POWER')) return '#F2CC0C';
    if (target.includes('MEMORY') || target.includes('FB_')) return '#B877D9';
    return colors[index % colors.length];
  };

  const getThresholdColor = (value: number, thresholds: any) => {
    if (!thresholds?.steps) return '#73BF69';
    
    for (let i = thresholds.steps.length - 1; i >= 0; i--) {
      if (value >= thresholds.steps[i].value) {
        return thresholds.steps[i].color;
      }
    }
    return thresholds.steps[0]?.color || '#73BF69';
  };

  return (
    <React.Fragment>

      <div 
        className={`transition-all duration-300 shadow-lg ${
          isExpanded 
            ? 'fixed inset-0 z-50 bg-black expanded-panel' 
            : 'bg-gray-900 border border-gray-700 rounded-lg overflow-hidden hover:border-gray-500'
        }`}
        style={{
          gridColumn: isExpanded ? 'unset' : `span ${Math.min(panel.gridPos.w, window.innerWidth < 640 ? 12 : window.innerWidth < 1024 ? 18 : 24)}`,
          gridRow: isExpanded ? 'unset' : `span ${panel.gridPos.h}`,
          minHeight: isExpanded ? '100vh' : '200px'
        }}
      >
        {/* Panel Header */}
        <div className={`bg-gray-800 border-b border-gray-700 ${isExpanded ? 'p-4' : 'p-3'}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <h3 className={`text-white font-semibold ${isExpanded ? 'text-xl' : 'text-sm'}`}>{panel.title}</h3>
              {isExpanded && (
                <span className="px-2 py-1 bg-blue-600 text-blue-100 text-xs rounded-full font-medium">
                  Expanded
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-2 hover:bg-gray-700 rounded-lg text-gray-300 hover:text-white transition-colors"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
                
                {showMenu && (
                  <div className="absolute right-0 top-full mt-1 bg-gray-800 border border-gray-600 rounded-lg shadow-xl z-10 min-w-48">
                    <button
                      onClick={() => { onEdit(panel.id); setShowMenu(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => { onDuplicate(panel.id); setShowMenu(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                    >
                      <Copy className="w-4 h-4" />
                      Duplicate
                    </button>
                    <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors">
                      <Share2 className="w-4 h-4" />
                      Share
                    </button>
                    <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors">
                      <Download className="w-4 h-4" />
                      Export
                    </button>
                    <hr className="border-gray-600 my-1" />
                    <button
                      onClick={() => { onDelete(panel.id); setShowMenu(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-600/20 hover:text-red-300 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                )}
              </div>
              
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className={`p-2 rounded-lg transition-all ${
                  isExpanded 
                    ? 'bg-blue-600 text-white hover:bg-blue-700' 
                    : 'hover:bg-gray-700 text-gray-300 hover:text-white'
                }`}
              >
                {isExpanded ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
          

        </div>

        {/* Panel Content */}
        <div 
          className={isExpanded ? 'bg-black' : 'bg-gray-900'}
          style={{ height: isExpanded ? 'calc(100vh - 10rem)' : '100%' }}
        >
          <div className="h-full p-4">
            {renderVisualization()}
          </div>
        </div>
      </div>
    </React.Fragment>
  );
};

export function DashboardV3() {
  const [timeSeriesData, setTimeSeriesData] = useState<any[]>([]);
  const [gpuDevices, setGpuDevices] = useState<any[]>([]);
  const [latestMetrics, setLatestMetrics] = useState({ util: 0, temp: 0, memory: 0, power: 0 });
  const [timeRange, setTimeRange] = useState('15m');
  const [refreshInterval, setRefreshInterval] = useState(5);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [editingPanel, setEditingPanel] = useState<string | null>(null);
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [filters, setFilters] = useState({
    datacenter: 'all',
    rack: 'all',
    gpu: 'all',
    vm: 'all'
  });

  const [panels, setPanels] = useState<Panel[]>([
    {
      id: 'gpu-utilization',
      title: 'GPU Utilization (%)',
      type: 'timeseries',
      targets: ['utilization_gpu'],
      gridPos: { x: 0, y: 0, w: 12, h: 10 },
      options: {
        legend: { displayMode: 'visible', placement: 'bottom', values: [] },
        tooltip: { mode: 'single', sort: 'none' },
        displayMode: 'list',
        orientation: 'horizontal',
        graphStyle: 'line',
        fillOpacity: 0.1,
        pointSize: 0,
        lineWidth: 2,
        stacking: 'none',
        nullValue: 'null'
      },
      fieldConfig: {
        defaults: {
          color: { mode: 'palette-classic' },
          unit: '%',
          decimals: 1,
          thresholds: {
            steps: [
              { color: 'green', value: 0 },
              { color: 'yellow', value: 70 },
              { color: 'red', value: 90 }
            ]
          },
          mappings: []
        },
        overrides: []
      },
      transformations: []
    },
    {
      id: 'temperature',
      title: 'GPU Temperature (°C)',
      type: 'timeseries',
      targets: ['temperature_gpu'],
      gridPos: { x: 12, y: 0, w: 12, h: 10 },
      options: {
        legend: { displayMode: 'visible', placement: 'bottom', values: [] },
        tooltip: { mode: 'single', sort: 'none' },
        displayMode: 'list',
        orientation: 'horizontal',
        graphStyle: 'area',
        fillOpacity: 0.3,
        pointSize: 0,
        lineWidth: 2,
        stacking: 'none',
        nullValue: 'null'
      },
      fieldConfig: {
        defaults: {
          color: { mode: 'palette-classic' },
          unit: '°C',
          decimals: 1,
          thresholds: {
            steps: [
              { color: 'green', value: 0 },
              { color: 'yellow', value: 75 },
              { color: 'red', value: 85 }
            ]
          },
          mappings: []
        },
        overrides: []
      },
      transformations: []
    },
    {
      id: 'power-usage',
      title: 'Power Consumption (W)',
      type: 'timeseries',
      targets: ['power_draw'],
      gridPos: { x: 0, y: 10, w: 12, h: 10 },
      options: {
        legend: { displayMode: 'visible', placement: 'bottom', values: [] },
        tooltip: { mode: 'single', sort: 'none' },
        displayMode: 'list',
        orientation: 'horizontal',
        graphStyle: 'bars',
        fillOpacity: 0.8,
        pointSize: 0,
        lineWidth: 2,
        stacking: 'none',
        nullValue: 'null'
      },
      fieldConfig: {
        defaults: {
          color: { mode: 'palette-classic' },
          unit: 'W',
          decimals: 0,
          thresholds: {
            steps: [
              { color: 'green', value: 0 },
              { color: 'yellow', value: 300 },
              { color: 'red', value: 400 }
            ]
          },
          mappings: []
        },
        overrides: []
      },
      transformations: []
    },
    {
      id: 'memory-gauge',
      title: 'Memory Usage',
      type: 'gauge',
      targets: ['memory_used'],
      gridPos: { x: 12, y: 10, w: 6, h: 10 },
      options: {
        legend: { displayMode: 'hidden', placement: 'bottom', values: [] },
        tooltip: { mode: 'single', sort: 'none' },
        displayMode: 'basic',
        orientation: 'horizontal',
        graphStyle: 'line',
        fillOpacity: 0.1,
        pointSize: 0,
        lineWidth: 2,
        stacking: 'none',
        nullValue: 'null'
      },
      fieldConfig: {
        defaults: {
          color: { mode: 'thresholds' },
          unit: 'MB',
          min: 0,
          max: 40960,
          decimals: 0,
          thresholds: {
            steps: [
              { color: '#73BF69', value: 0 },
              { color: '#F2CC0C', value: 30000 },
              { color: '#E02F44', value: 35000 }
            ]
          },
          mappings: []
        },
        overrides: []
      },
      transformations: []
    },
    {
      id: 'utilization-stat',
      title: 'Current GPU Utilization',
      type: 'stat',
      targets: ['utilization_gpu'],
      gridPos: { x: 18, y: 10, w: 6, h: 10 },
      options: {
        legend: { displayMode: 'hidden', placement: 'bottom', values: [] },
        tooltip: { mode: 'single', sort: 'none' },
        displayMode: 'basic',
        orientation: 'horizontal',
        graphStyle: 'line',
        fillOpacity: 0.1,
        pointSize: 0,
        lineWidth: 2,
        stacking: 'none',
        nullValue: 'null'
      },
      fieldConfig: {
        defaults: {
          color: { mode: 'thresholds' },
          unit: '%',
          decimals: 1,
          thresholds: {
            steps: [
              { color: '#73BF69', value: 0 },
              { color: '#F2CC0C', value: 70 },
              { color: '#E02F44', value: 90 }
            ]
          },
          mappings: []
        },
        overrides: []
      },
      transformations: []
    },
    {
      id: 'metrics-pie',
      title: 'Metrics Distribution',
      type: 'piechart',
      targets: ['utilization_gpu', 'temperature_gpu', 'power_draw'],
      gridPos: { x: 0, y: 20, w: 8, h: 8 },
      options: {
        legend: { displayMode: 'visible', placement: 'right', values: [] },
        tooltip: { mode: 'single', sort: 'none' },
        displayMode: 'basic',
        orientation: 'horizontal',
        graphStyle: 'line',
        fillOpacity: 0.1,
        pointSize: 0,
        lineWidth: 2,
        stacking: 'none',
        nullValue: 'null'
      },
      fieldConfig: {
        defaults: {
          color: { mode: 'palette-classic' },
          unit: 'misc',
          decimals: 1,
          thresholds: { steps: [] },
          mappings: []
        },
        overrides: []
      },
      transformations: []
    },
    {
      id: 'heatmap-panel',
      title: 'Performance Heatmap',
      type: 'heatmap',
      targets: ['utilization_gpu', 'temperature_gpu'],
      gridPos: { x: 8, y: 20, w: 8, h: 8 },
      options: {
        legend: { displayMode: 'hidden', placement: 'bottom', values: [] },
        tooltip: { mode: 'single', sort: 'none' },
        displayMode: 'basic',
        orientation: 'horizontal',
        graphStyle: 'line',
        fillOpacity: 0.1,
        pointSize: 0,
        lineWidth: 2,
        stacking: 'none',
        nullValue: 'null'
      },
      fieldConfig: {
        defaults: {
          color: { mode: 'palette-spectrum' },
          unit: 'misc',
          decimals: 1,
          thresholds: { steps: [] },
          mappings: []
        },
        overrides: []
      },
      transformations: []
    },
    {
      id: 'gpu-devices-table',
      title: 'GPU Devices Overview',
      type: 'table',
      targets: ['utilization_gpu', 'temperature_gpu', 'power_draw', 'memory_used'],
      gridPos: { x: 16, y: 20, w: 8, h: 8 },
      options: {
        legend: { displayMode: 'hidden', placement: 'bottom', values: [] },
        tooltip: { mode: 'single', sort: 'none' },
        displayMode: 'table',
        orientation: 'horizontal',
        graphStyle: 'line',
        fillOpacity: 0.1,
        pointSize: 0,
        lineWidth: 2,
        stacking: 'none',
        nullValue: 'null'
      },
      fieldConfig: {
        defaults: {
          color: { mode: 'palette-classic' },
          unit: 'misc',
          decimals: 1,
          thresholds: { steps: [] },
          mappings: []
        },
        overrides: []
      },
      transformations: []
    }
  ]);

  const handleDuplicatePanel = (panelId: string) => {
    const panel = panels.find(p => p.id === panelId);
    if (panel) {
      const newPanel = {
        ...panel,
        id: `${panel.id}-copy-${Date.now()}`,
        title: `${panel.title} (Copy)`,
        gridPos: { ...panel.gridPos, y: panel.gridPos.y + panel.gridPos.h }
      };
      setPanels([...panels, newPanel]);
    }
  };

  const handleDeletePanel = (panelId: string) => {
    setPanels(panels.filter(p => p.id !== panelId));
  };

  // Fetch data from InfluxDB
  useEffect(() => {
    const api = new GPUMonitoringAPI(defaultAPIConfig, defaultInfluxDBConfig);
    
    const fetchData = async () => {
      try {
        const [data, gpus, util, temp, memory, power] = await Promise.all([
          api.fetchTimeSeriesData(timeRange),
          api.fetchGPUDevices(),
          api.fetchLatestMetric('utilization_gpu'),
          api.fetchLatestMetric('temperature_gpu'),
          api.fetchLatestMetric('memory_used'),
          api.fetchLatestMetric('power_draw')
        ]);
        
        setGpuDevices(gpus);
        setLatestMetrics({ util, temp, memory, power });
        
        // Apply filter multipliers if filters are active
        if (filters.datacenter !== 'all' || filters.rack !== 'all' || filters.gpu !== 'all' || filters.vm !== 'all') {
          const filterMultiplier = {
            datacenter: filters.datacenter === 'dc1' ? 1.2 : filters.datacenter === 'dc2' ? 0.8 : 1.0,
            rack: filters.rack === 'rack1' ? 1.1 : filters.rack === 'rack2' ? 0.9 : 1.0,
            gpu: filters.gpu === 'gpu0' ? 1.0 : filters.gpu === 'gpu1' ? 1.3 : filters.gpu === 'gpu2' ? 0.7 : 1.0,
            vm: filters.vm === 'vm1' ? 1.0 : filters.vm === 'vm2' ? 1.2 : filters.vm === 'vm3' ? 0.8 : 1.0
          };
          
          const totalMultiplier = Object.values(filterMultiplier).reduce((a, b) => a * b, 1);
          
          const filteredData = data.map(point => ({
            ...point,
            utilization_gpu: point.utilization_gpu * totalMultiplier,
            temperature_gpu: point.temperature_gpu + (totalMultiplier - 1) * 10,
            power_draw: point.power_draw * totalMultiplier,
            memory_used: point.memory_used * totalMultiplier
          }));
          
          setTimeSeriesData(filteredData);
        } else {
          setTimeSeriesData(data);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      }
    };

    fetchData();
    if (autoRefresh) {
      const interval = setInterval(fetchData, refreshInterval * 1000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh, refreshInterval, filters, timeRange]);

  return (
    <>
      <style>{`
        select option {
          background-color: #1f2937 !important;
          color: white !important;
        }
        .expanded-panel {
          background-color: #000000 !important;
          opacity: 1 !important;
        }
      `}</style>
      <div className="min-h-screen bg-gray-950 text-white">
        {/* Grafana-style Header */}
        <div className="bg-gray-900 border-b border-gray-700 px-6 py-3">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                  <Activity className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-lg lg:text-xl font-medium text-white">GPU Monitoring Dashboard v3</h1>
                <span className="px-2 py-1 bg-green-600 text-green-100 text-xs rounded-full">Live</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Clock className="w-4 h-4" />
                <span>Last {timeRange}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Global Filters */}
              <div className="flex flex-col lg:flex-row items-start lg:items-center gap-3 w-full lg:w-auto">
                <button
                  onClick={() => setFiltersExpanded(!filtersExpanded)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all duration-200 ${
                    filtersExpanded 
                      ? 'bg-blue-600 border-blue-500 text-white' 
                      : 'bg-gray-800 border-gray-600 text-gray-300 hover:bg-gray-700 hover:border-gray-500'
                  }`}
                >
                  <Filter className="w-4 h-4" />
                  <span className="text-sm font-medium">Global Filters</span>
                  {filtersExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                
                {filtersExpanded && (
                  <div className="w-full lg:w-auto px-4 py-3 bg-gray-800 rounded-lg border border-gray-600 shadow-lg">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="flex flex-col">
                        <label className="text-xs text-gray-400 mb-1">Datacenter</label>
                        <select
                          value={filters.datacenter}
                          onChange={(e) => setFilters({...filters, datacenter: e.target.value})}
                          className="bg-gray-700 border border-gray-600 rounded-md px-2 py-1.5 text-sm text-white hover:bg-gray-600 focus:border-blue-400 focus:outline-none transition-all w-full"
                          style={{ colorScheme: 'dark' }}
                        >
                          <option value="all">All DC</option>
                          <option value="dc1">DC-1</option>
                          <option value="dc2">DC-2</option>
                          <option value="dc3">DC-3</option>
                        </select>
                      </div>
                      
                      <div className="flex flex-col">
                        <label className="text-xs text-gray-400 mb-1">Rack</label>
                        <select
                          value={filters.rack}
                          onChange={(e) => setFilters({...filters, rack: e.target.value})}
                          className="bg-gray-700 border border-gray-600 rounded-md px-2 py-1.5 text-sm text-white hover:bg-gray-600 focus:border-blue-400 focus:outline-none transition-all w-full"
                          style={{ colorScheme: 'dark' }}
                        >
                          <option value="all">All Racks</option>
                          <option value="rack1">Rack-1</option>
                          <option value="rack2">Rack-2</option>
                          <option value="rack3">Rack-3</option>
                        </select>
                      </div>
                      
                      <div className="flex flex-col">
                        <label className="text-xs text-gray-400 mb-1">GPU</label>
                        <select
                          value={filters.gpu}
                          onChange={(e) => setFilters({...filters, gpu: e.target.value})}
                          className="bg-gray-700 border border-gray-600 rounded-md px-2 py-1.5 text-sm text-white hover:bg-gray-600 focus:border-blue-400 focus:outline-none transition-all w-full"
                          style={{ colorScheme: 'dark' }}
                        >
                          <option value="all">All GPUs</option>
                          <option value="gpu0">GPU-0</option>
                          <option value="gpu1">GPU-1</option>
                          <option value="gpu2">GPU-2</option>
                        </select>
                      </div>
                      
                      <div className="flex flex-col">
                        <label className="text-xs text-gray-400 mb-1">VM</label>
                        <select
                          value={filters.vm}
                          onChange={(e) => setFilters({...filters, vm: e.target.value})}
                          className="bg-gray-700 border border-gray-600 rounded-md px-2 py-1.5 text-sm text-white hover:bg-gray-600 focus:border-blue-400 focus:outline-none transition-all w-full"
                          style={{ colorScheme: 'dark' }}
                        >
                          <option value="all">All VMs</option>
                          <option value="vm1">VM-001</option>
                          <option value="vm2">VM-002</option>
                          <option value="vm3">VM-003</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Time Range Picker */}
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm text-white hover:bg-gray-700 focus:border-blue-400 focus:bg-gray-700 focus:outline-none transition-colors"
                style={{ colorScheme: 'dark' }}
              >
                <option value="5m">Last 5 minutes</option>
                <option value="15m">Last 15 minutes</option>
                <option value="1h">Last 1 hour</option>
                <option value="6h">Last 6 hours</option>
                <option value="24h">Last 24 hours</option>
              </select>

              {/* Refresh Interval */}
              <select
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(Number(e.target.value))}
                className="bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm text-white hover:bg-gray-700 focus:border-blue-400 focus:bg-gray-700 focus:outline-none transition-colors"
                style={{ colorScheme: 'dark' }}
              >
                <option value={5}>5s</option>
                <option value={10}>10s</option>
                <option value={30}>30s</option>
                <option value={60}>1m</option>
              </select>

              {/* Auto Refresh Toggle */}
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`flex items-center gap-2 px-3 py-1 rounded text-sm ${
                  autoRefresh 
                    ? 'bg-green-600 text-white' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <RefreshCw className={`w-4 h-4 ${autoRefresh ? 'animate-spin' : ''}`} />
                {autoRefresh ? 'Auto' : 'Manual'}
              </button>

              {/* Add Panel */}
              <button className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition-colors">
                <Plus className="w-4 h-4" />
                Add panel
              </button>

              {/* Settings */}
              <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="p-4 bg-gray-950">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/20 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="text-slate-400 text-sm">GPU Utilization</div>
                <Activity className="w-5 h-5 text-cyan-400" />
              </div>
              <div className="text-3xl text-cyan-400 mb-1">{latestMetrics.util.toFixed(1)}%</div>
              <div className="text-xs text-slate-500">Latest from InfluxDB</div>
            </div>
            
            <div className="bg-gradient-to-br from-orange-500/10 to-red-600/10 border border-orange-500/20 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="text-slate-400 text-sm">Temperature</div>
                <Zap className="w-5 h-5 text-orange-400" />
              </div>
              <div className="text-3xl text-orange-400 mb-1">{latestMetrics.temp.toFixed(1)}°C</div>
              <div className="text-xs text-slate-500">Latest from InfluxDB</div>
            </div>
            
            <div className="bg-gradient-to-br from-purple-500/10 to-pink-600/10 border border-purple-500/20 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="text-slate-400 text-sm">Memory Usage</div>
                <BarChart3 className="w-5 h-5 text-purple-400" />
              </div>
              <div className="text-3xl text-purple-400 mb-1">{latestMetrics.memory.toFixed(0)} MB</div>
              <div className="text-xs text-slate-500">Latest from InfluxDB</div>
            </div>
            
            <div className="bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/20 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="text-slate-400 text-sm">GPU Devices</div>
                <Gauge className="w-5 h-5 text-green-400" />
              </div>
              <div className="text-3xl text-green-400 mb-1">{gpuDevices.length}</div>
              <div className="text-xs text-slate-500">Active GPUs</div>
            </div>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="p-2 sm:p-4 bg-gray-950">
          <div 
            className="grid gap-2 sm:gap-3"
            style={{
              gridTemplateColumns: window.innerWidth < 640 ? 'repeat(12, 1fr)' : window.innerWidth < 1024 ? 'repeat(18, 1fr)' : 'repeat(24, 1fr)',
              gridAutoRows: '60px'
            }}
          >
            {panels.map(panel => (
              <GrafanaPanel
                key={panel.id}
                panel={panel}
                data={timeSeriesData}
                onEdit={setEditingPanel}
                onDuplicate={handleDuplicatePanel}
                onDelete={handleDeletePanel}
                filters={filters}
                setFilters={setFilters}
              />
            ))}
          </div>
        </div>

        {/* Panel Edit Modal */}
        {editingPanel && (
          <div className="fixed inset-0 bg-gray-950 bg-opacity-95 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-gray-900 border-2 border-gray-600 rounded-xl p-6 w-[800px] max-h-[80vh] overflow-y-auto shadow-2xl relative z-10">
              <h3 className="text-lg font-semibold mb-4 text-white">Panel Configuration</h3>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-300 mb-2 font-medium">Panel Title</label>
                    <input
                      type="text"
                      className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:border-blue-400 focus:outline-none transition-colors"
                      defaultValue={panels.find(p => p.id === editingPanel)?.title}
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-2 font-medium">Visualization</label>
                    <select className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:border-blue-400 focus:outline-none transition-colors" style={{ colorScheme: 'dark' }}>
                      <option value="timeseries">Time series</option>
                      <option value="stat">Stat</option>
                      <option value="gauge">Gauge</option>
                      <option value="table">Table</option>
                      <option value="piechart">Pie chart</option>
                      <option value="barchart">Bar chart</option>
                      <option value="heatmap">Heatmap</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-2 font-medium">Unit</label>
                    <select className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:border-blue-400 focus:outline-none transition-colors" style={{ colorScheme: 'dark' }}>
                      <option value="short">Short</option>
                      <option value="percent">Percent (%)</option>
                      <option value="celsius">Celsius (°C)</option>
                      <option value="watt">Watt (W)</option>
                      <option value="bytes">Bytes</option>
                      <option value="hertz">Hertz (Hz)</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-300 mb-2 font-medium">Graph Style</label>
                    <select className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:border-blue-400 focus:outline-none transition-colors" style={{ colorScheme: 'dark' }}>
                      <option value="line">Line</option>
                      <option value="area">Area</option>
                      <option value="bars">Bars</option>
                      <option value="points">Points</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-2 font-medium">Line Width</label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      defaultValue="2"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-2 font-medium">Fill Opacity</label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      defaultValue="0.1"
                      className="w-full"
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setEditingPanel(null)}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setEditingPanel(null)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm transition-colors"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}