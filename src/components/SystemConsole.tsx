import { useState, useEffect, useRef } from 'react';
import { Terminal, Play, Pause, Trash2, Download, Filter, CheckCircle, XCircle, AlertCircle, Activity, MapPin } from 'lucide-react';

interface LogEntry {
  id: string;
  timestamp: Date;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG' | 'SUCCESS';
  service: string;
  message: string;
  dataCenter?: string;
  rack?: string;
  gpu?: string;
}

interface ServiceStatus {
  name: string;
  status: 'running' | 'stopped' | 'error';
  uptime: string;
  restarts: number;
  cpu: number;
  memory: number;
  color: string;
  dataCenter: string;
}

interface FilterState {
  dataCenter: string;
  rack: string;
  gpu: string;
}

interface SystemConsoleProps {
  filters: FilterState;
}

export function SystemConsole({ filters }: SystemConsoleProps) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isRunning, setIsRunning] = useState(true);
  const [autoScroll, setAutoScroll] = useState(false);
  const [filter, setFilter] = useState<'all' | 'INFO' | 'WARN' | 'ERROR' | 'DEBUG' | 'SUCCESS'>('all');
  const logsEndRef = useRef<HTMLDivElement>(null);
  const logsContainerRef = useRef<HTMLDivElement>(null);

  const [services, setServices] = useState<ServiceStatus[]>([
    { name: 'DCGM Exporter', status: 'running', uptime: '4h 23m', restarts: 0, cpu: 2.3, memory: 156, color: 'green', dataCenter: 'dc1' },
    { name: 'Prometheus', status: 'running', uptime: '4h 23m', restarts: 0, cpu: 8.7, memory: 2340, color: 'orange', dataCenter: 'dc1' },
    { name: 'Grafana', status: 'running', uptime: '4h 23m', restarts: 0, cpu: 3.2, memory: 890, color: 'blue', dataCenter: 'dc1' },
    { name: 'TimescaleDB', status: 'running', uptime: '4h 23m', restarts: 0, cpu: 12.4, memory: 4560, color: 'purple', dataCenter: 'dc2' },
    { name: 'Kafka', status: 'running', uptime: '4h 23m', restarts: 0, cpu: 15.6, memory: 3200, color: 'cyan', dataCenter: 'dc1' },
    { name: 'Kubecost', status: 'running', uptime: '4h 23m', restarts: 1, cpu: 1.8, memory: 450, color: 'pink', dataCenter: 'dc2' },
    { name: 'Alert Manager', status: 'running', uptime: '4h 23m', restarts: 0, cpu: 0.9, memory: 234, color: 'yellow', dataCenter: 'dc1' },
    { name: 'Node Exporter', status: 'running', uptime: '4h 23m', restarts: 0, cpu: 0.5, memory: 128, color: 'indigo', dataCenter: 'dc3' },
  ]);

  const generateLog = (): LogEntry => {
    const levels: LogEntry['level'][] = ['INFO', 'WARN', 'ERROR', 'DEBUG', 'SUCCESS'];
    const services = ['DCGM', 'Prometheus', 'Grafana', 'TimescaleDB', 'Kafka', 'AlertManager', 'NodeExporter', 'Kubecost'];
    const dataCenters = ['dc1', 'dc2', 'dc3', 'dc4'];
    const racks = ['rack-a1', 'rack-a2', 'rack-a3', 'rack-b1', 'rack-c1'];
    
    const messages = {
      INFO: [
        'GPU metrics collected from gpu_h1n2_{n}',
        'Scraping metrics endpoint successful',
        'Health check passed for all GPU nodes',
        'Kafka consumer processed batch of {n} messages',
        'TimescaleDB insert completed: {n} rows',
        'Alert rule evaluation completed',
        'Dashboard query executed in {n}ms',
        'Backup process completed successfully',
      ],
      WARN: [
        'GPU temperature rising on gpu_h1n2_{n}: {n}°C',
        'Memory usage high on gpu_h1n2_{n}: {n}%',
        'Kafka consumer lag detected: {n} messages',
        'Slow query detected: {n}ms',
        'Connection pool utilization high: {n}%',
        'Disk usage warning: {n}% used',
      ],
      ERROR: [
        'Failed to scrape metrics from gpu_h1n2_{n}',
        'ECC double-bit error detected on gpu_h1n2_{n}',
        'Connection timeout to TimescaleDB',
        'Kafka producer failed to send message',
        'Alert notification failed: webhook timeout',
        'GPU {n} not responding to health check',
      ],
      DEBUG: [
        'Processing GPU metrics for tenant_{n}',
        'Cache hit rate: {n}%',
        'Query plan optimization applied',
        'Metric validation passed for {n} datapoints',
        'Connection pool: {n}/100 active',
        'GC cycle completed in {n}ms',
      ],
      SUCCESS: [
        'GPU cluster health check: ALL SYSTEMS OPERATIONAL',
        'Metrics ingestion pipeline healthy',
        'All {n} GPU nodes responding normally',
        'Data retention policy executed successfully',
        'Alert rule updated successfully',
        'Service restart completed',
      ],
    };

    const level = levels[Math.floor(Math.random() * levels.length)];
    const service = services[Math.floor(Math.random() * services.length)];
    const messageTemplates = messages[level];
    let message = messageTemplates[Math.floor(Math.random() * messageTemplates.length)];
    
    // Replace {n} with random numbers
    message = message.replace(/{n}/g, () => Math.floor(Math.random() * 100).toString());

    return {
      id: Date.now().toString() + Math.random(),
      timestamp: new Date(),
      level,
      service,
      message,
      dataCenter: dataCenters[Math.floor(Math.random() * dataCenters.length)],
      rack: racks[Math.floor(Math.random() * racks.length)],
      gpu: `gpu-${Math.floor(Math.random() * 24)}`,
    };
  };

  useEffect(() => {
    // Generate initial logs
    const initialLogs = Array.from({ length: 50 }, generateLog);
    setLogs(initialLogs);

    // Add new logs continuously
    const interval = setInterval(() => {
      if (isRunning) {
        const newLog = generateLog();
        setLogs(prev => [...prev.slice(-200), newLog]); // Keep last 200 logs
      }
    }, Math.random() * 1500 + 500);

    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    // Update service stats
    const interval = setInterval(() => {
      setServices(prev => prev.map(service => ({
        ...service,
        cpu: Math.max(0.1, Math.min(20, service.cpu + (Math.random() - 0.5) * 2)),
        memory: Math.max(50, service.memory + (Math.random() - 0.5) * 50),
      })));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (autoScroll && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, autoScroll]);

  const handleScroll = () => {
    if (logsContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = logsContainerRef.current;
      const isAtBottom = Math.abs(scrollHeight - scrollTop - clientHeight) < 50;
      setAutoScroll(isAtBottom);
    }
  };

  const getLevelColor = (level: LogEntry['level']) => {
    switch (level) {
      case 'INFO':
        return 'text-blue-400';
      case 'WARN':
        return 'text-yellow-400';
      case 'ERROR':
        return 'text-red-400';
      case 'DEBUG':
        return 'text-slate-400';
      case 'SUCCESS':
        return 'text-green-400';
    }
  };

  const getLevelBg = (level: LogEntry['level']) => {
    switch (level) {
      case 'INFO':
        return 'bg-blue-500/10';
      case 'WARN':
        return 'bg-yellow-500/10';
      case 'ERROR':
        return 'bg-red-500/10';
      case 'DEBUG':
        return 'bg-slate-500/10';
      case 'SUCCESS':
        return 'bg-green-500/10';
    }
  };

  const getStatusIcon = (status: ServiceStatus['status']) => {
    switch (status) {
      case 'running':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'stopped':
        return <XCircle className="w-4 h-4 text-slate-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
    }
  };

  const clearLogs = () => {
    setLogs([]);
  };

  const downloadLogs = () => {
    const logText = filteredLogs.map(log => 
      `[${log.timestamp.toISOString()}] [${log.level}] [${log.service}] ${log.message}`
    ).join('\n');
    
    const blob = new Blob([logText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gpu-monitor-logs-${Date.now()}.log`;
    a.click();
  };

  const filteredLogs = logs
    .filter(log => filter === 'all' || log.level === filter)
    .filter(log => {
      // Apply global filters
      if (filters.dataCenter !== 'all' && log.dataCenter !== filters.dataCenter) return false;
      if (filters.rack !== 'all' && log.rack !== filters.rack) return false;
      if (filters.gpu !== 'all' && log.gpu !== filters.gpu) return false;
      return true;
    });

  const filteredServices = services.filter(service => {
    if (filters.dataCenter !== 'all' && service.dataCenter !== filters.dataCenter) return false;
    return true;
  });

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-slate-100 mb-1 text-2xl">System Console</h2>
        <div className="flex items-center gap-3">
          <p className="text-slate-400">Real-time system logs and service monitoring</p>
          
          {/* Filter Context Display */}
          {(filters.dataCenter !== 'all' || filters.rack !== 'all' || filters.gpu !== 'all') && (
            <div className="flex items-center gap-2 px-3 py-1 bg-slate-800/50 border border-slate-700/30 rounded-lg">
              <MapPin className="w-3 h-3 text-cyan-400" />
              <span className="text-xs text-slate-400">
                Viewing: {filters.dataCenter !== 'all' && filters.dataCenter}
                {filters.rack !== 'all' && ` / ${filters.rack}`}
                {filters.gpu !== 'all' && ` / ${filters.gpu}`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Service Status Grid */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {filteredServices.map((service, index) => (
          <div
            key={index}
            className="bg-gradient-to-br from-slate-800/40 to-slate-900/40 border border-slate-700/30 rounded-xl p-3 backdrop-blur-xl shadow-lg"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {getStatusIcon(service.status)}
                <span className="text-slate-100 text-sm">{service.name}</span>
              </div>
              <div className="flex items-center gap-1">
                <Activity className="w-3 h-3 text-green-400 animate-pulse" />
              </div>
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Uptime:</span>
                <span className="text-slate-300">{service.uptime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">CPU:</span>
                <span className="text-cyan-400">{service.cpu.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Memory:</span>
                <span className="text-purple-400">{Math.round(service.memory)} MB</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Restarts:</span>
                <span className={service.restarts > 0 ? 'text-yellow-400' : 'text-green-400'}>
                  {service.restarts}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Console Controls */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl shadow-xl mb-4">
        <div className="flex items-center justify-between p-4 border-b border-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500/20 to-emerald-600/20 rounded-xl flex items-center justify-center border border-green-500/30">
              <Terminal className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <h3 className="text-slate-100">Live Console Output</h3>
              <p className="text-slate-400 text-sm">{filteredLogs.length} log entries</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Filter */}
            <div className="flex items-center gap-2 px-3 py-2 bg-slate-800/50 rounded-lg border border-slate-700/30">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="bg-transparent text-slate-300 text-sm focus:outline-none"
              >
                <option value="all">All Levels</option>
                <option value="INFO">INFO</option>
                <option value="WARN">WARN</option>
                <option value="ERROR">ERROR</option>
                <option value="DEBUG">DEBUG</option>
                <option value="SUCCESS">SUCCESS</option>
              </select>
            </div>

            {/* Auto Scroll Toggle */}
            <button
              onClick={() => setAutoScroll(!autoScroll)}
              className={`px-3 py-2 rounded-lg text-sm transition-all border ${
                autoScroll
                  ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
                  : 'bg-slate-800/50 text-slate-400 border-slate-700/30'
              }`}
            >
              Auto-scroll
            </button>

            {/* Play/Pause */}
            <button
              onClick={() => setIsRunning(!isRunning)}
              className="p-2 hover:bg-slate-800/50 rounded-lg transition-colors border border-slate-700/30"
            >
              {isRunning ? (
                <Pause className="w-4 h-4 text-orange-400" />
              ) : (
                <Play className="w-4 h-4 text-green-400" />
              )}
            </button>

            {/* Clear */}
            <button
              onClick={clearLogs}
              className="p-2 hover:bg-red-500/20 rounded-lg transition-colors border border-slate-700/30"
            >
              <Trash2 className="w-4 h-4 text-red-400" />
            </button>

            {/* Download */}
            <button
              onClick={downloadLogs}
              className="px-3 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-500 hover:to-blue-500 transition-all shadow-lg text-sm flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        {/* Console Log Output */}
        <div
          ref={logsContainerRef}
          onScroll={handleScroll}
          className="h-[400px] overflow-y-auto bg-slate-950/50 font-mono text-sm p-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900"
        >
          {filteredLogs.map((log, index) => (
            <div
              key={log.id}
              className={`flex gap-3 py-1.5 px-2 rounded hover:bg-slate-800/30 transition-colors ${getLevelBg(log.level)}`}
            >
              <span className="text-slate-500 flex-shrink-0 w-24">
                {log.timestamp.toLocaleTimeString()}.{log.timestamp.getMilliseconds().toString().padStart(3, '0')}
              </span>
              <span className={`flex-shrink-0 w-16 ${getLevelColor(log.level)}`}>
                [{log.level}]
              </span>
              <span className="text-cyan-400 flex-shrink-0 w-32">
                [{log.service}]
              </span>
              <span className="text-slate-300 flex-1">
                {log.message}
              </span>
            </div>
          ))}
          <div ref={logsEndRef} />
        </div>

        {/* Console Footer Stats */}
        <div className="flex items-center justify-between p-3 border-t border-slate-800/50 text-xs">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-slate-400">
                {isRunning ? 'Streaming' : 'Paused'}
              </span>
            </div>
            <div className="text-slate-500">
              Total: <span className="text-slate-300">{logs.length}</span>
            </div>
            <div className="text-slate-500">
              Errors: <span className="text-red-400">{logs.filter(l => l.level === 'ERROR').length}</span>
            </div>
            <div className="text-slate-500">
              Warnings: <span className="text-yellow-400">{logs.filter(l => l.level === 'WARN').length}</span>
            </div>
          </div>
          <div className="text-slate-500">
            Last update: {logs[logs.length - 1]?.timestamp.toLocaleTimeString() || 'N/A'}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/5 border border-green-500/20 rounded-xl p-3 shadow-xl">
          <div className="text-slate-400 text-sm mb-1">Running Services</div>
          <div className="text-2xl text-green-400">
            {filteredServices.filter(s => s.status === 'running').length}/{filteredServices.length}
          </div>
        </div>
        <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/5 border border-blue-500/20 rounded-xl p-3 shadow-xl">
          <div className="text-slate-400 text-sm mb-1">Avg CPU Usage</div>
          <div className="text-2xl text-blue-400">
            {filteredServices.length > 0 
              ? (filteredServices.reduce((sum, s) => sum + s.cpu, 0) / filteredServices.length).toFixed(1)
              : '0'
            }%
          </div>
        </div>
        <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/5 border border-purple-500/20 rounded-xl p-3 shadow-xl">
          <div className="text-slate-400 text-sm mb-1">Total Memory</div>
          <div className="text-2xl text-purple-400">
            {(filteredServices.reduce((sum, s) => sum + s.memory, 0) / 1024).toFixed(1)} GB
          </div>
        </div>
        <div className="bg-gradient-to-br from-orange-500/10 to-amber-500/5 border border-orange-500/20 rounded-xl p-3 shadow-xl">
          <div className="text-slate-400 text-sm mb-1">Filtered Logs</div>
          <div className="text-2xl text-orange-400">
            {filteredLogs.length}
          </div>
        </div>
      </div>
    </div>
  );
}