import { useState, useEffect } from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export function PerformanceMetrics() {
  const [timeRange, setTimeRange] = useState<'1m' | '5m' | '15m' | '1h'>('5m');
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    // Generate initial data
    const generateData = (points: number) => {
      const now = Date.now();
      return Array.from({ length: points }, (_, i) => ({
        time: new Date(now - (points - i) * 2000).toLocaleTimeString(),
        gpuUsage: Number((Math.random() * 40 + 40).toFixed(2)),
        temperature: Number((Math.random() * 15 + 65).toFixed(2)),
        memoryUsage: Number((Math.random() * 10 + 60).toFixed(2)),
        powerDraw: Number((Math.random() * 100 + 280).toFixed(2)),
        fanSpeed: Number((Math.random() * 30 + 50).toFixed(2)),
        clockSpeed: Number((Math.random() * 400 + 1900).toFixed(2)),
      }));
    };

    setData(generateData(50));

    const interval = setInterval(() => {
      setData(prev => {
        const newData = [...prev.slice(1)];
        const lastPoint = prev[prev.length - 1];
        newData.push({
          time: new Date().toLocaleTimeString(),
          gpuUsage: Number(Math.max(20, Math.min(100, lastPoint.gpuUsage + (Math.random() - 0.5) * 15)).toFixed(2)),
          temperature: Number(Math.max(60, Math.min(85, lastPoint.temperature + (Math.random() - 0.5) * 3)).toFixed(2)),
          memoryUsage: Number(Math.max(40, Math.min(100, lastPoint.memoryUsage + (Math.random() - 0.5) * 8)).toFixed(2)),
          powerDraw: Number(Math.max(200, Math.min(450, lastPoint.powerDraw + (Math.random() - 0.5) * 40)).toFixed(2)),
          fanSpeed: Number(Math.max(30, Math.min(100, lastPoint.fanSpeed + (Math.random() - 0.5) * 10)).toFixed(2)),
          clockSpeed: Number(Math.max(1500, Math.min(2500, lastPoint.clockSpeed + (Math.random() - 0.5) * 200)).toFixed(2)),
        });
        return newData;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [timeRange]);

  const currentMetrics = data[data.length - 1] || {};

  return (
    <div className="p-4 lg:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-slate-100 mb-1 text-xl lg:text-2xl font-bold">Performance Metrics</h2>
          <p className="text-slate-400 text-sm">Detailed real-time performance monitoring</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {(['1m', '5m', '15m', '1h'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                timeRange === range
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20'
                  : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700/50 border border-slate-700/30'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* GPU Usage Chart */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-4 lg:p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-100 text-lg font-medium">GPU Utilization</h3>
            <div className="text-cyan-400 font-bold text-lg">
              {(currentMetrics.gpuUsage || 0).toFixed(2)}%
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="gpuGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fill: '#64748b' }} />
              <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
                labelStyle={{ color: '#cbd5e1' }}
              />
              <Area type="monotone" dataKey="gpuUsage" stroke="#3b82f6" fill="url(#gpuGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Temperature Chart */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-4 lg:p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-100 text-lg font-medium">Temperature</h3>
            <div className="text-orange-400 font-bold text-lg">
              {(currentMetrics.temperature || 0).toFixed(2)}°C
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fill: '#64748b' }} />
              <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} domain={[50, 90]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
                labelStyle={{ color: '#cbd5e1' }}
              />
              <Area type="monotone" dataKey="temperature" stroke="#f97316" fill="url(#tempGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Memory Usage Chart */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-4 lg:p-6 shadow-xl xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-100 text-lg font-medium">Memory Usage</h3>
            <div className="text-purple-400 font-bold text-lg">
              {(currentMetrics.memoryUsage || 0).toFixed(2)}%
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="memGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fill: '#64748b' }} />
              <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
                labelStyle={{ color: '#cbd5e1' }}
              />
              <Area type="monotone" dataKey="memoryUsage" stroke="#a855f7" fill="url(#memGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Power and Clock Speed Combined */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-4 lg:p-6 shadow-xl xl:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
            <h3 className="text-slate-100 text-lg font-medium">Power Draw & Clock Speed</h3>
            <div className="flex gap-4 sm:gap-6">
              <div className="text-yellow-400 font-bold">
                {(currentMetrics.powerDraw || 0).toFixed(2)}W
              </div>
              <div className="text-cyan-400 font-bold">
                {(currentMetrics.clockSpeed || 0).toFixed(2)} MHz
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fill: '#64748b' }} />
              <YAxis yAxisId="left" stroke="#64748b" tick={{ fill: '#64748b' }} />
              <YAxis yAxisId="right" orientation="right" stroke="#64748b" tick={{ fill: '#64748b' }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
                labelStyle={{ color: '#cbd5e1' }}
              />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="powerDraw" stroke="#eab308" name="Power (W)" strokeWidth={2} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="clockSpeed" stroke="#06b6d4" name="Clock (MHz)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
