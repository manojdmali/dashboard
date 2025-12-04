import { useState, useEffect } from 'react';
import { Database, Activity, HardDrive, Zap, CheckCircle, AlertCircle, Clock, TrendingUp } from 'lucide-react';

export function DataPipeline() {
  const [kafkaStatus, setKafkaStatus] = useState({
    status: 'healthy',
    messagesPerSec: 1247,
    lag: 128,
    partitions: 12,
  });

  const [timescaleStatus, setTimescaleStatus] = useState({
    status: 'healthy',
    insertsPerSec: 856,
    connections: 45,
    dbSize: '2.4 TB',
  });

  const [collectorStats, setCollectorStats] = useState({
    nvidia: { active: 24, collecting: true },
    amd: { active: 8, collecting: true },
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setKafkaStatus(prev => ({
        ...prev,
        messagesPerSec: Math.round(1000 + Math.random() * 500),
        lag: Math.round(100 + Math.random() * 100),
      }));

      setTimescaleStatus(prev => ({
        ...prev,
        insertsPerSec: Math.round(800 + Math.random() * 200),
        connections: Math.round(40 + Math.random() * 20),
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 rounded-xl flex items-center justify-center border border-cyan-500/30 backdrop-blur-sm">
            <Database className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <h2 className="text-slate-100 text-3xl font-bold">GPU Data Collection Pipeline</h2>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-green-400 text-sm font-medium">DCGM Pipeline Active</span>
            </div>
          </div>
        </div>
        <p className="text-slate-400">Real-time GPU telemetry collection via DCGM agents and time-series storage</p>
      </div>

      {/* Pipeline Status Overview */}
      <div className="grid grid-cols-4 gap-6 mb-6">
        <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/5 border border-green-500/20 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <div className="text-sm text-slate-400">Pipeline Status</div>
              <div className="text-lg text-green-400">Healthy</div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/5 border border-blue-500/20 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <Activity className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <div className="text-sm text-slate-400">GPU Nodes</div>
              <div className="text-lg text-blue-400">{collectorStats.nvidia.active + collectorStats.amd.active}</div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/5 border border-purple-500/20 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <div className="text-sm text-slate-400">DCGM Metrics/sec</div>
              <div className="text-lg text-purple-400">{kafkaStatus.messagesPerSec}</div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500/10 to-amber-500/5 border border-orange-500/20 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center">
              <HardDrive className="w-6 h-6 text-orange-400" />
            </div>
            <div>
              <div className="text-sm text-slate-400">Storage Used</div>
              <div className="text-lg text-orange-400">{timescaleStatus.dbSize}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Data Collection Flow */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6 mb-6 shadow-xl">
        <h3 className="text-slate-100 mb-6 text-xl">GPU Telemetry Collection Flow</h3>
        
        <div className="grid grid-cols-5 gap-4 items-center">
          {/* DCGM Collector */}
          <div className="bg-gradient-to-br from-green-500/10 to-emerald-600/5 border border-green-500/30 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                <Activity className="w-4 h-4 text-green-400" />
              </div>
              <div className="text-sm text-green-400">DCGM</div>
            </div>
            <div className="text-xs text-slate-400 mb-2">NVIDIA Collector</div>
            <div className="flex items-center gap-1 mb-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs text-slate-300">{collectorStats.nvidia.active} nodes</span>
            </div>
            <div className="text-xs text-slate-500">Port 9400</div>
          </div>

          <div className="flex items-center justify-center">
            <div className="flex items-center gap-1">
              <div className="w-16 h-0.5 bg-gradient-to-r from-green-500 to-cyan-500"></div>
              <div className="w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-4 border-l-cyan-500"></div>
            </div>
          </div>

          {/* Kafka */}
          <div className="bg-gradient-to-br from-cyan-500/10 to-blue-600/5 border border-cyan-500/30 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                <Zap className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-sm text-cyan-400">Kafka</div>
            </div>
            <div className="text-xs text-slate-400 mb-2">Message Queue</div>
            <div className="text-xs text-slate-300 mb-1">{kafkaStatus.messagesPerSec} msg/s</div>
            <div className="text-xs text-slate-500">Lag: {kafkaStatus.lag}</div>
          </div>

          <div className="flex items-center justify-center">
            <div className="flex items-center gap-1">
              <div className="w-16 h-0.5 bg-gradient-to-r from-cyan-500 to-purple-500"></div>
              <div className="w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-4 border-l-purple-500"></div>
            </div>
          </div>

          {/* TimescaleDB */}
          <div className="bg-gradient-to-br from-purple-500/10 to-pink-600/5 border border-purple-500/30 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <Database className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-sm text-purple-400">TimescaleDB</div>
            </div>
            <div className="text-xs text-slate-400 mb-2">Time-Series DB</div>
            <div className="text-xs text-slate-300 mb-1">{timescaleStatus.insertsPerSec} inserts/s</div>
            <div className="text-xs text-slate-500">{timescaleStatus.connections} connections</div>
          </div>
        </div>

        {/* AMD Collection Flow */}
        <div className="mt-6 pt-6 border-t border-slate-800/50">
          <div className="grid grid-cols-5 gap-4 items-center">
            <div className="bg-gradient-to-br from-red-500/10 to-orange-600/5 border border-red-500/30 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-red-500/20 rounded-lg flex items-center justify-center">
                  <Activity className="w-4 h-4 text-red-400" />
                </div>
                <div className="text-sm text-red-400">ROCm-SMI</div>
              </div>
              <div className="text-xs text-slate-400 mb-2">AMD Collector</div>
              <div className="flex items-center gap-1 mb-1">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-slate-300">{collectorStats.amd.active} nodes</span>
              </div>
              <div className="text-xs text-slate-500">10-30s interval</div>
            </div>

            <div className="flex items-center justify-center">
              <div className="flex items-center gap-1">
                <div className="w-16 h-0.5 bg-gradient-to-r from-red-500 to-cyan-500"></div>
                <div className="w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-4 border-l-cyan-500"></div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-cyan-500/10 to-blue-600/5 border border-cyan-500/30 rounded-xl p-4">
              <div className="text-sm text-cyan-400 mb-2">Unified Schema</div>
              <div className="text-xs text-slate-400">Normalized metrics</div>
            </div>

            <div className="flex items-center justify-center">
              <div className="flex items-center gap-1">
                <div className="w-16 h-0.5 bg-gradient-to-r from-cyan-500 to-purple-500"></div>
                <div className="w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-4 border-l-purple-500"></div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-500/10 to-pink-600/5 border border-purple-500/30 rounded-xl p-4">
              <div className="text-sm text-purple-400 mb-2">Same Storage</div>
              <div className="text-xs text-slate-400">TimescaleDB</div>
            </div>
          </div>
        </div>
      </div>

      {/* Kafka Metrics */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center">
              <Zap className="w-5 h-5 text-cyan-400" />
            </div>
            <h3 className="text-slate-100 text-lg">Kafka Metrics</h3>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Topic</span>
              <span className="text-cyan-400">gpu_metrics</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Consumer Group</span>
              <span className="text-slate-300">tsdb_ingestor</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Partitions</span>
              <span className="text-slate-300">{kafkaStatus.partitions}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Messages/sec</span>
              <span className="text-green-400">{kafkaStatus.messagesPerSec}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Consumer Lag</span>
              <span className={kafkaStatus.lag < 200 ? 'text-green-400' : 'text-orange-400'}>
                {kafkaStatus.lag} messages
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Retention</span>
              <span className="text-slate-300">24 hours</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Batch Size</span>
              <span className="text-slate-300">1,000 messages</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <Database className="w-5 h-5 text-purple-400" />
            </div>
            <h3 className="text-slate-100 text-lg">TimescaleDB Metrics</h3>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Status</span>
              <span className="text-green-400 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Connected
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Inserts/sec</span>
              <span className="text-green-400">{timescaleStatus.insertsPerSec}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Active Connections</span>
              <span className="text-slate-300">{timescaleStatus.connections}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Database Size</span>
              <span className="text-slate-300">{timescaleStatus.dbSize}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Batch Size</span>
              <span className="text-slate-300">1,000 metrics</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Insert Frequency</span>
              <span className="text-slate-300">Every 5 seconds</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Write Mode</span>
              <span className="text-slate-300">Durable (fsync)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Data Retention Policy */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
            <Clock className="w-5 h-5 text-blue-400" />
          </div>
          <h3 className="text-slate-100 text-lg">Data Retention Policy</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-800/50 border-b border-slate-700/50">
              <tr>
                <th className="px-6 py-4 text-left text-slate-300 text-sm">Data Type</th>
                <th className="px-6 py-4 text-left text-slate-300 text-sm">Resolution</th>
                <th className="px-6 py-4 text-left text-slate-300 text-sm">Retention</th>
                <th className="px-6 py-4 text-left text-slate-300 text-sm">Aggregation</th>
                <th className="px-6 py-4 text-left text-slate-300 text-sm">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/30">
              <tr className="hover:bg-slate-800/20 transition-colors">
                <td className="px-6 py-4 text-slate-100">Raw metrics</td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                    1 minute
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-300">30 days</td>
                <td className="px-6 py-4 text-slate-400">None</td>
                <td className="px-6 py-4">
                  <span className="flex items-center gap-2 text-green-400">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Active
                  </span>
                </td>
              </tr>
              <tr className="hover:bg-slate-800/20 transition-colors">
                <td className="px-6 py-4 text-slate-100">Hourly aggregates</td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-blue-500/20 text-blue-400 border border-blue-500/30">
                    1 hour
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-300">1 year</td>
                <td className="px-6 py-4 text-slate-400">avg, min, max, p95, p99</td>
                <td className="px-6 py-4">
                  <span className="flex items-center gap-2 text-green-400">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Active
                  </span>
                </td>
              </tr>
              <tr className="hover:bg-slate-800/20 transition-colors">
                <td className="px-6 py-4 text-slate-100">Daily aggregates</td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-purple-500/20 text-purple-400 border border-purple-500/30">
                    1 day
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-300">2 years</td>
                <td className="px-6 py-4 text-slate-400">avg, min, max</td>
                <td className="px-6 py-4">
                  <span className="flex items-center gap-2 text-green-400">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Active
                  </span>
                </td>
              </tr>
              <tr className="hover:bg-slate-800/20 transition-colors">
                <td className="px-6 py-4 text-slate-100">Monthly summary</td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-orange-500/20 text-orange-400 border border-orange-500/30">
                    1 month
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-300">5 years</td>
                <td className="px-6 py-4 text-slate-400">avg, min, max</td>
                <td className="px-6 py-4">
                  <span className="flex items-center gap-2 text-green-400">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Active
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-800/50 grid grid-cols-3 gap-4">
          <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/30">
            <div className="text-slate-400 text-sm mb-2">Compression Schedule</div>
            <div className="text-slate-100 mb-1">Data &gt; 7 days old</div>
            <div className="text-xs text-green-400">50-80% size reduction</div>
          </div>
          <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/30">
            <div className="text-slate-400 text-sm mb-2">Cold Storage Archive</div>
            <div className="text-slate-100 mb-1">Data &gt; 1 year</div>
            <div className="text-xs text-blue-400">S3/GCS Archive</div>
          </div>
          <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/30">
            <div className="text-slate-400 text-sm mb-2">Retention Job</div>
            <div className="text-slate-100 mb-1">Daily at 2 AM UTC</div>
            <div className="text-xs text-purple-400">Automated cleanup</div>
          </div>
        </div>
      </div>
    </div>
  );
}