import { useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Calendar, Download, TrendingUp, TrendingDown } from 'lucide-react';

export function HistoricalData() {
  const [viewMode, setViewMode] = useState<'hourly' | 'daily' | 'weekly'>('hourly');

  const hourlyData = Array.from({ length: 24 }, (_, i) => ({
    time: `${i}:00`,
    avgGpu: Number((Math.random() * 40 + 40).toFixed(2)),
    avgTemp: Number((Math.random() * 10 + 68).toFixed(2)),
    avgMemory: Number((Math.random() * 30 + 50).toFixed(2)),
    maxGpu: Number((Math.random() * 30 + 70).toFixed(2)),
    maxTemp: Number((Math.random() * 10 + 75).toFixed(2)),
  }));

  const dailyData = Array.from({ length: 7 }, (_, i) => ({
    day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
    avgGpu: Number((Math.random() * 30 + 45).toFixed(2)),
    avgTemp: Number((Math.random() * 8 + 70).toFixed(2)),
    avgMemory: Number((Math.random() * 25 + 55).toFixed(2)),
    peakGpu: Number((Math.random() * 20 + 75).toFixed(2)),
    uptime: Number((Math.random() * 12 + 6).toFixed(2)),
  }));

  const weeklyData = Array.from({ length: 4 }, (_, i) => ({
    week: `Week ${i + 1}`,
    avgGpu: Number((Math.random() * 25 + 50).toFixed(2)),
    avgTemp: Number((Math.random() * 6 + 71).toFixed(2)),
    avgMemory: Number((Math.random() * 20 + 60).toFixed(2)),
    totalUptime: Number((Math.random() * 60 + 80).toFixed(2)),
  }));

  const currentData = viewMode === 'hourly' ? hourlyData : viewMode === 'daily' ? dailyData : weeklyData;

  const stats = [
    { label: 'Avg GPU Usage', value: '67%', change: '+5%', trend: 'up' },
    { label: 'Avg Temperature', value: '72°C', change: '-2°C', trend: 'down' },
    { label: 'Peak Usage', value: '94%', change: '+12%', trend: 'up' },
    { label: 'Total Uptime', value: '168h', change: '+24h', trend: 'up' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-slate-100 mb-1">Analytics & Historical Data</h2>
          <p className="text-slate-400 text-sm">Performance trends and statistics</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Download className="w-4 h-4" />
          Export Data
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-4 gap-6 mb-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-slate-900 border border-slate-800 rounded-lg p-6">
            <div className="flex items-start justify-between mb-2">
              <div className="text-slate-400 text-sm">{stat.label}</div>
              {stat.trend === 'up' ? (
                <TrendingUp className="w-4 h-4 text-green-400" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-400" />
              )}
            </div>
            <div className="text-slate-100 mb-1">{stat.value}</div>
            <div className={`text-sm ${stat.trend === 'up' ? 'text-green-400' : 'text-red-400'}`}>
              {stat.change} from last period
            </div>
          </div>
        ))}
      </div>

      {/* Time Range Selector */}
      <div className="flex gap-2 mb-6">
        {(['hourly', 'daily', 'weekly'] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className={`px-4 py-2 rounded-lg text-sm transition-colors capitalize ${
              viewMode === mode
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            {mode}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {/* GPU Usage Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <h3 className="text-slate-100 mb-4">GPU Usage Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={currentData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey={viewMode === 'hourly' ? 'time' : viewMode === 'daily' ? 'day' : 'week'}
                stroke="#64748b"
                tick={{ fill: '#64748b' }}
              />
              <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
                labelStyle={{ color: '#cbd5e1' }}
              />
              <Legend />
              <Bar dataKey="avgGpu" fill="#3b82f6" name="Average GPU %" />
              {viewMode === 'hourly' && <Bar dataKey="maxGpu" fill="#60a5fa" name="Max GPU %" />}
              {viewMode === 'daily' && <Bar dataKey="peakGpu" fill="#60a5fa" name="Peak GPU %" />}
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Temperature Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <h3 className="text-slate-100 mb-4">Temperature Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={currentData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey={viewMode === 'hourly' ? 'time' : viewMode === 'daily' ? 'day' : 'week'}
                stroke="#64748b"
                tick={{ fill: '#64748b' }}
              />
              <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} domain={[60, 85]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
                labelStyle={{ color: '#cbd5e1' }}
              />
              <Legend />
              <Line type="monotone" dataKey="avgTemp" stroke="#f97316" strokeWidth={2} name="Avg Temperature (°C)" />
              {viewMode === 'hourly' && (
                <Line type="monotone" dataKey="maxTemp" stroke="#fb923c" strokeWidth={2} name="Max Temperature (°C)" />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Memory Usage Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <h3 className="text-slate-100 mb-4">Memory Usage Patterns</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={currentData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey={viewMode === 'hourly' ? 'time' : viewMode === 'daily' ? 'day' : 'week'}
                stroke="#64748b"
                tick={{ fill: '#64748b' }}
              />
              <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
                labelStyle={{ color: '#cbd5e1' }}
              />
              <Legend />
              <Line type="monotone" dataKey="avgMemory" stroke="#a855f7" strokeWidth={2} name="Avg Memory Usage %" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Session Information */}
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
            <h3 className="text-slate-100 mb-4">Session Statistics</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-slate-400">Total Sessions</span>
                <span className="text-slate-100">342</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Avg Session Length</span>
                <span className="text-slate-100">3h 45m</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Longest Session</span>
                <span className="text-slate-100">12h 18m</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total GPU Hours</span>
                <span className="text-slate-100">1,284h</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
            <h3 className="text-slate-100 mb-4">Performance Metrics</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-slate-400">Thermal Throttles</span>
                <span className="text-green-400">0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Power Limit Hits</span>
                <span className="text-yellow-400">23</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Avg Power Efficiency</span>
                <span className="text-slate-100">89%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Performance Score</span>
                <span className="text-green-400">Excellent</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
