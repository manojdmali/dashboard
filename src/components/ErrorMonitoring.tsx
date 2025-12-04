import { useState, useEffect } from 'react';
import { AlertOctagon, XCircle, AlertTriangle, TrendingUp, Activity } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export function ErrorMonitoring() {
  const [errorData, setErrorData] = useState<any[]>([]);
  const [eccErrors, setEccErrors] = useState({
    singleBit: 142,
    doubleBit: 0,
  });
  const [xidErrors, setXidErrors] = useState(3);
  const [pcieErrors, setPcieErrors] = useState(12);

  useEffect(() => {
    const generateData = (points: number) => {
      return Array.from({ length: points }, (_, i) => ({
        time: new Date(Date.now() - (points - i) * 60000).toLocaleTimeString(),
        eccSingleBit: Math.floor(Math.random() * 10),
        eccDoubleBit: Math.random() > 0.95 ? 1 : 0,
        xidErrors: Math.random() > 0.9 ? 1 : 0,
        pcieErrors: Math.floor(Math.random() * 3),
        memBandwidth: Number((Math.random() * 30 + 60).toFixed(2)),
      }));
    };

    setErrorData(generateData(30));

    const interval = setInterval(() => {
      setErrorData(prev => {
        const newData = [...prev.slice(1)];
        newData.push({
          time: new Date().toLocaleTimeString(),
          eccSingleBit: Math.floor(Math.random() * 10),
          eccDoubleBit: Math.random() > 0.95 ? 1 : 0,
          xidErrors: Math.random() > 0.9 ? 1 : 0,
          pcieErrors: Math.floor(Math.random() * 3),
          memBandwidth: Number((Math.random() * 30 + 60).toFixed(2)),
        });
        return newData;
      });

      setEccErrors(prev => ({
        singleBit: prev.singleBit + (Math.random() > 0.7 ? Math.floor(Math.random() * 3) : 0),
        doubleBit: prev.doubleBit + (Math.random() > 0.98 ? 1 : 0),
      }));

      setXidErrors(prev => prev + (Math.random() > 0.95 ? 1 : 0));
      setPcieErrors(prev => prev + (Math.random() > 0.8 ? Math.floor(Math.random() * 2) : 0));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-slate-100 mb-1 text-2xl">Error Monitoring & Hardware Health</h2>
        <p className="text-slate-400">Real-time GPU error tracking and memory integrity monitoring</p>
      </div>

      {/* Error Summary Cards */}
      <div className="grid grid-cols-4 gap-6 mb-6">
        <div className="bg-gradient-to-br from-yellow-500/10 to-amber-500/5 border border-yellow-500/20 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-yellow-400" />
            </div>
            <div>
              <div className="text-sm text-slate-400">ECC Single-Bit</div>
              <div className="text-2xl text-yellow-400">{eccErrors.singleBit}</div>
            </div>
          </div>
          <div className="text-xs text-slate-500">Correctable errors</div>
        </div>

        <div className="bg-gradient-to-br from-red-500/10 to-pink-500/5 border border-red-500/20 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
              <XCircle className="w-6 h-6 text-red-400" />
            </div>
            <div>
              <div className="text-sm text-slate-400">ECC Double-Bit</div>
              <div className="text-2xl text-red-400">{eccErrors.doubleBit}</div>
            </div>
          </div>
          <div className="text-xs text-slate-500">Uncorrectable errors</div>
        </div>

        <div className="bg-gradient-to-br from-orange-500/10 to-red-500/5 border border-orange-500/20 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center">
              <AlertOctagon className="w-6 h-6 text-orange-400" />
            </div>
            <div>
              <div className="text-sm text-slate-400">XID Errors</div>
              <div className="text-2xl text-orange-400">{xidErrors}</div>
            </div>
          </div>
          <div className="text-xs text-slate-500">Critical GPU events</div>
        </div>

        <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/5 border border-purple-500/20 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <Activity className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <div className="text-sm text-slate-400">PCIe Errors</div>
              <div className="text-2xl text-purple-400">{pcieErrors}</div>
            </div>
          </div>
          <div className="text-xs text-slate-500">Bus communication errors</div>
        </div>
      </div>

      {/* ECC Error Chart */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6 mb-6 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-slate-100 text-lg mb-1">ECC Error Trends</h3>
            <p className="text-slate-400 text-sm">Memory error correction monitoring</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-lg">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-green-400 text-sm">ECC Enabled</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={errorData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="time" stroke="#64748b" tick={{ fill: '#64748b' }} />
            <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
              labelStyle={{ color: '#cbd5e1' }}
            />
            <Legend />
            <Line type="monotone" dataKey="eccSingleBit" stroke="#eab308" name="Single-Bit Errors" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="eccDoubleBit" stroke="#ef4444" name="Double-Bit Errors" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* XID and PCIe Errors */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-orange-500/20 rounded-xl flex items-center justify-center">
              <AlertOctagon className="w-5 h-5 text-orange-400" />
            </div>
            <h3 className="text-slate-100 text-lg">XID Error Events</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={errorData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fill: '#64748b' }} />
              <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                labelStyle={{ color: '#cbd5e1' }}
              />
              <Line type="monotone" dataKey="xidErrors" stroke="#f97316" strokeWidth={2} dot={true} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <Activity className="w-5 h-5 text-purple-400" />
            </div>
            <h3 className="text-slate-100 text-lg">PCIe Bus Errors</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={errorData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fill: '#64748b' }} />
              <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                labelStyle={{ color: '#cbd5e1' }}
              />
              <Line type="monotone" dataKey="pcieErrors" stroke="#a855f7" strokeWidth={2} dot={true} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Memory Bandwidth */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-slate-100 text-lg mb-1">Memory Bandwidth Utilization</h3>
            <p className="text-slate-400 text-sm">Real-time memory throughput monitoring</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={errorData}>
            <defs>
              <linearGradient id="bandwidthGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="time" stroke="#64748b" tick={{ fill: '#64748b' }} />
            <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} domain={[0, 100]} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
              labelStyle={{ color: '#cbd5e1' }}
            />
            <Line type="monotone" dataKey="memBandwidth" stroke="#06b6d4" fill="url(#bandwidthGradient)" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Error Details */}
      <div className="grid grid-cols-3 gap-6 mt-6">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6 shadow-xl">
          <h3 className="text-slate-100 mb-4 text-lg">ECC Memory Status</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-400">ECC Mode</span>
              <span className="text-green-400">Enabled</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Correctable Errors</span>
              <span className="text-yellow-400">{eccErrors.singleBit}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Uncorrectable Errors</span>
              <span className={eccErrors.doubleBit > 0 ? 'text-red-400' : 'text-green-400'}>
                {eccErrors.doubleBit}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Error Rate</span>
              <span className="text-slate-300">0.02%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Memory Health</span>
              <span className="text-green-400">Excellent</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6 shadow-xl">
          <h3 className="text-slate-100 mb-4 text-lg">XID Error Codes</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-400">XID 31 (Power)</span>
              <span className="text-slate-300">0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">XID 43 (Driver)</span>
              <span className="text-orange-400">2</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">XID 48 (Hung)</span>
              <span className="text-slate-300">0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">XID 64 (Thermal)</span>
              <span className="text-orange-400">1</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Total Events</span>
              <span className="text-orange-400">{xidErrors}</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6 shadow-xl">
          <h3 className="text-slate-100 mb-4 text-lg">PCIe Bus Status</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-400">Link Speed</span>
              <span className="text-green-400">Gen 4 x16</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Bus Errors</span>
              <span className="text-purple-400">{pcieErrors}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Replay Count</span>
              <span className="text-slate-300">45</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Link Status</span>
              <span className="text-green-400">Active</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Bus Health</span>
              <span className="text-green-400">Good</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
