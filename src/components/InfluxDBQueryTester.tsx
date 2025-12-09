import { useState } from 'react';
import { Play, Download, Copy, AlertCircle, CheckCircle, Database } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { toast } from 'sonner@2.0.3';

const defaultQuery = `from(bucket: "telegraf")
  |> range(start: -6h)
  |> filter(fn: (r) => r._measurement == "nvidia_smi" and r.host == "ESDS-70-H100-Node-1" and r.index == "0" and r._field == "utilization_gpu")`;

export function InfluxDBQueryTester() {
  const [query, setQuery] = useState(defaultQuery);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [chartType, setChartType] = useState<'line' | 'bar' | 'area'>('line');

  const influxConfig = {
    url: import.meta.env.VITE_INFLUXDB_URL || 'http://174.141.238.57:8086',
    token: import.meta.env.VITE_INFLUXDB_TOKEN || '',
    org: import.meta.env.VITE_INFLUXDB_ORG || 'admin',
  };

  const executeQuery = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    setChartData([]);

    try {
      const response = await fetch(`${influxConfig.url}/api/v2/query?org=${influxConfig.org}`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${influxConfig.token}`,
          'Content-Type': 'application/vnd.flux',
          'Accept': 'application/csv',
        },
        body: query,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Query failed: ${response.status} - ${errorText}`);
      }

      const csvData = await response.text();
      const parsed = parseCSV(csvData);
      setResult(csvData);
      setChartData(parsed);
      toast.success(`Query executed successfully! ${parsed.length} data points`);
    } catch (err: any) {
      setError(err.message);
      toast.error('Query execution failed');
    } finally {
      setLoading(false);
    }
  };

  const parseCSV = (csv: string) => {
    const lines = csv.split('\n').filter(line => line.trim() && !line.startsWith('#'));
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim());
    const data: any[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      const row: any = {};

      headers.forEach((header, index) => {
        const value = values[index]?.trim();
        if (header === '_time') {
          row.time = new Date(value).toLocaleTimeString();
          row.timestamp = new Date(value).getTime();
        } else if (header === '_value') {
          row.value = parseFloat(value);
        } else {
          row[header] = value;
        }
      });

      if (row.time && row.value !== undefined) {
        data.push(row);
      }
    }

    return data;
  };

  const copyQuery = () => {
    navigator.clipboard.writeText(query);
    toast.success('Query copied to clipboard');
  };

  const downloadResult = () => {
    if (!result) return;
    const blob = new Blob([result], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `influxdb-result-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Result downloaded');
  };

  const sampleQueries = [
    {
      name: 'GPU Utilization',
      query: `from(bucket: "telegraf")
  |> range(start: -6h)
  |> filter(fn: (r) => r._measurement == "nvidia_smi" and r.host == "ESDS-70-H100-Node-1" and r.index == "0" and r._field == "utilization_gpu")`,
    },
    {
      name: 'GPU Temperature',
      query: `from(bucket: "telegraf")
  |> range(start: -6h)
  |> filter(fn: (r) => r._measurement == "nvidia_smi" and r.host == "ESDS-70-H100-Node-1" and r.index == "0" and r._field == "temperature_gpu")`,
    },
    {
      name: 'GPU Memory',
      query: `from(bucket: "telegraf")
  |> range(start: -6h)
  |> filter(fn: (r) => r._measurement == "nvidia_smi" and r.host == "ESDS-70-H100-Node-1" and r.index == "0" and r._field == "memory_used")`,
    },
    {
      name: 'Power Draw',
      query: `from(bucket: "telegraf")
  |> range(start: -6h)
  |> filter(fn: (r) => r._measurement == "nvidia_smi" and r.host == "ESDS-70-H100-Node-1" and r.index == "0" and r._field == "power_draw")`,
    },
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500/20 to-pink-600/20 rounded-xl flex items-center justify-center border border-purple-500/30">
            <Database className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <h2 className="text-slate-100 text-3xl font-bold">InfluxDB Query Tester</h2>
            <p className="text-slate-400">Test Flux queries and visualize results in real-time</p>
          </div>
        </div>
      </div>

      {/* Connection Info */}
      <div className="mb-6 p-4 bg-slate-900/50 border border-slate-800/50 rounded-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-slate-400 text-sm">Connected to InfluxDB</span>
            </div>
            <span className="text-slate-500 text-sm">URL: {influxConfig.url}</span>
            <span className="text-slate-500 text-sm">Org: {influxConfig.org}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Query Editor */}
        <div className="col-span-2 space-y-6">
          {/* Sample Queries */}
          <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4">
            <h3 className="text-slate-100 mb-3">Sample Queries</h3>
            <div className="flex gap-2">
              {sampleQueries.map((sample) => (
                <button
                  key={sample.name}
                  onClick={() => setQuery(sample.query)}
                  className="px-3 py-2 bg-slate-800/50 text-slate-300 border border-slate-700/30 rounded-lg hover:bg-slate-700/50 transition-all text-sm"
                >
                  {sample.name}
                </button>
              ))}
            </div>
          </div>

          {/* Query Input */}
          <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-slate-100">Flux Query</h3>
              <button
                onClick={copyQuery}
                className="flex items-center gap-2 px-3 py-1.5 bg-slate-800/50 text-slate-400 border border-slate-700/30 rounded-lg hover:bg-slate-700/50 transition-all text-sm"
              >
                <Copy className="w-3 h-3" />
                Copy
              </button>
            </div>
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full h-64 bg-slate-950/50 border border-slate-700/30 rounded-lg px-4 py-3 text-slate-100 font-mono text-sm focus:outline-none focus:border-purple-500/50 resize-none"
              placeholder="Enter your Flux query here..."
            />
            <div className="flex items-center justify-between mt-3">
              <div className="text-slate-500 text-xs">
                Lines: {query.split('\n').length} | Characters: {query.length}
              </div>
              <button
                onClick={executeQuery}
                disabled={loading || !query.trim()}
                className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-500 hover:to-pink-500 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Play className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                {loading ? 'Executing...' : 'Execute Query'}
              </button>
            </div>
          </div>

          {/* Results */}
          {(result || error) && (
            <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  {error ? (
                    <>
                      <AlertCircle className="w-5 h-5 text-red-400" />
                      <h3 className="text-red-400">Error</h3>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <h3 className="text-green-400">Query Result</h3>
                    </>
                  )}
                </div>
                {result && (
                  <button
                    onClick={downloadResult}
                    className="flex items-center gap-2 px-3 py-1.5 bg-slate-800/50 text-slate-400 border border-slate-700/30 rounded-lg hover:bg-slate-700/50 transition-all text-sm"
                  >
                    <Download className="w-3 h-3" />
                    Download CSV
                  </button>
                )}
              </div>
              <div className="bg-slate-950/50 border border-slate-700/30 rounded-lg p-4 max-h-64 overflow-auto">
                <pre className="text-slate-300 text-xs font-mono whitespace-pre-wrap">
                  {error || result}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Visualization */}
        <div className="space-y-6">
          {/* Chart Type Selector */}
          <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4">
            <h3 className="text-slate-100 mb-3">Chart Type</h3>
            <div className="flex gap-2">
              {(['line', 'bar', 'area'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setChartType(type)}
                  className={`flex-1 px-3 py-2 rounded-lg text-sm transition-all ${
                    chartType === type
                      ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                      : 'bg-slate-800/50 text-slate-400 border border-slate-700/30'
                  }`}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Chart */}
          <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4">
            <h3 className="text-slate-100 mb-3">Visualization</h3>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={400}>
                {chartType === 'line' ? (
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                    <XAxis dataKey="time" stroke="#64748b" style={{ fontSize: '12px' }} />
                    <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                      labelStyle={{ color: '#cbd5e1' }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="value" stroke="#a855f7" strokeWidth={2} dot={false} />
                  </LineChart>
                ) : chartType === 'bar' ? (
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                    <XAxis dataKey="time" stroke="#64748b" style={{ fontSize: '12px' }} />
                    <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                      labelStyle={{ color: '#cbd5e1' }}
                    />
                    <Legend />
                    <Bar dataKey="value" fill="#a855f7" />
                  </BarChart>
                ) : (
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                    <XAxis dataKey="time" stroke="#64748b" style={{ fontSize: '12px' }} />
                    <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                      labelStyle={{ color: '#cbd5e1' }}
                    />
                    <Legend />
                    <Area type="monotone" dataKey="value" stroke="#a855f7" fillOpacity={1} fill="url(#colorValue)" />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            ) : (
              <div className="h-[400px] flex items-center justify-center text-slate-500">
                <div className="text-center">
                  <Database className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Execute a query to see visualization</p>
                </div>
              </div>
            )}
          </div>

          {/* Stats */}
          {chartData.length > 0 && (
            <div className="bg-slate-900/50 border border-slate-800/50 rounded-xl p-4">
              <h3 className="text-slate-100 mb-3">Statistics</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Data Points:</span>
                  <span className="text-slate-100">{chartData.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Min Value:</span>
                  <span className="text-slate-100">{Math.min(...chartData.map(d => d.value)).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Max Value:</span>
                  <span className="text-slate-100">{Math.max(...chartData.map(d => d.value)).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Average:</span>
                  <span className="text-slate-100">
                    {(chartData.reduce((sum, d) => sum + d.value, 0) / chartData.length).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
