import { useState, useEffect } from 'react';
import { Search, X, AlertCircle } from 'lucide-react';

interface Process {
  pid: number;
  name: string;
  type: string;
  gpuUsage: number;
  memoryUsage: number;
  encoderUsage: number;
  decoderUsage: number;
}

export function ProcessList() {
  const [processes, setProcesses] = useState<Process[]>([
    { pid: 12840, name: 'Cyberpunk2077.exe', type: 'Graphics', gpuUsage: 42, memoryUsage: 8450, encoderUsage: 0, decoderUsage: 0 },
    { pid: 9384, name: 'chrome.exe', type: 'Graphics', gpuUsage: 15, memoryUsage: 2340, encoderUsage: 5, decoderUsage: 8 },
    { pid: 7652, name: 'obs64.exe', type: 'Graphics', gpuUsage: 8, memoryUsage: 1890, encoderUsage: 25, decoderUsage: 0 },
    { pid: 15234, name: 'blender.exe', type: 'Compute', gpuUsage: 5, memoryUsage: 3200, encoderUsage: 0, decoderUsage: 0 },
    { pid: 8921, name: 'Discord.exe', type: 'Graphics', gpuUsage: 3, memoryUsage: 456, encoderUsage: 0, decoderUsage: 12 },
    { pid: 11203, name: 'explorer.exe', type: 'Graphics', gpuUsage: 2, memoryUsage: 234, encoderUsage: 0, decoderUsage: 0 },
    { pid: 6543, name: 'dwm.exe', type: 'Graphics', gpuUsage: 1, memoryUsage: 178, encoderUsage: 0, decoderUsage: 0 },
    { pid: 4329, name: 'spotify.exe', type: 'Graphics', gpuUsage: 1, memoryUsage: 123, encoderUsage: 0, decoderUsage: 0 },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'gpuUsage' | 'memoryUsage'>('gpuUsage');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    const interval = setInterval(() => {
      setProcesses(prev => prev.map(proc => ({
        ...proc,
        gpuUsage: Math.max(0, Math.min(100, proc.gpuUsage + (Math.random() - 0.5) * 5)),
        memoryUsage: Math.max(0, proc.memoryUsage + (Math.random() - 0.5) * 100),
        encoderUsage: Math.max(0, Math.min(100, proc.encoderUsage + (Math.random() - 0.5) * 3)),
        decoderUsage: Math.max(0, Math.min(100, proc.decoderUsage + (Math.random() - 0.5) * 3)),
      })));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleSort = (key: typeof sortBy) => {
    if (sortBy === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setSortDirection('desc');
    }
  };

  const filteredProcesses = processes
    .filter(proc => proc.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      const multiplier = sortDirection === 'asc' ? 1 : -1;
      return (a[sortBy] > b[sortBy] ? 1 : -1) * multiplier;
    });

  const totalGpuUsage = processes.reduce((sum, proc) => sum + proc.gpuUsage, 0);
  const totalMemoryUsage = processes.reduce((sum, proc) => sum + proc.memoryUsage, 0);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-slate-100 mb-1">GPU Processes</h2>
        <p className="text-slate-400 text-sm">Active processes using GPU resources</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-6 mb-6">
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <div className="text-slate-400 text-sm mb-2">Total Processes</div>
          <div className="text-slate-100">{processes.length}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <div className="text-slate-400 text-sm mb-2">Combined GPU Usage</div>
          <div className="text-slate-100">{Math.round(totalGpuUsage)}%</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <div className="text-slate-400 text-sm mb-2">Total Memory Used</div>
          <div className="text-slate-100">{Math.round(totalMemoryUsage)} MB</div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6 relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="Search processes..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-12 pr-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Process Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-800">
              <tr>
                <th className="px-6 py-4 text-left text-slate-300 text-sm">PID</th>
                <th
                  className="px-6 py-4 text-left text-slate-300 text-sm cursor-pointer hover:text-slate-100"
                  onClick={() => handleSort('name')}
                >
                  Process Name {sortBy === 'name' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-4 text-left text-slate-300 text-sm">Type</th>
                <th
                  className="px-6 py-4 text-right text-slate-300 text-sm cursor-pointer hover:text-slate-100"
                  onClick={() => handleSort('gpuUsage')}
                >
                  GPU {sortBy === 'gpuUsage' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th
                  className="px-6 py-4 text-right text-slate-300 text-sm cursor-pointer hover:text-slate-100"
                  onClick={() => handleSort('memoryUsage')}
                >
                  Memory {sortBy === 'memoryUsage' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-4 text-right text-slate-300 text-sm">Encoder</th>
                <th className="px-6 py-4 text-right text-slate-300 text-sm">Decoder</th>
                <th className="px-6 py-4 text-right text-slate-300 text-sm">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredProcesses.map((process) => (
                <tr key={process.pid} className="hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 text-slate-400 text-sm">{process.pid}</td>
                  <td className="px-6 py-4 text-slate-100">{process.name}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 rounded text-xs ${
                      process.type === 'Graphics'
                        ? 'bg-blue-900/50 text-blue-300'
                        : 'bg-purple-900/50 text-purple-300'
                    }`}>
                      {process.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-20 h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 transition-all"
                          style={{ width: `${Math.min(100, process.gpuUsage)}%` }}
                        />
                      </div>
                      <span className="text-slate-100 text-sm min-w-[3rem]">
                        {Math.round(process.gpuUsage)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-slate-100 text-sm">
                    {Math.round(process.memoryUsage)} MB
                  </td>
                  <td className="px-6 py-4 text-right text-slate-400 text-sm">
                    {Math.round(process.encoderUsage)}%
                  </td>
                  <td className="px-6 py-4 text-right text-slate-400 text-sm">
                    {Math.round(process.decoderUsage)}%
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-red-400 hover:text-red-300 transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredProcesses.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="w-12 h-12 text-slate-600 mb-4" />
            <p className="text-slate-400">No processes found</p>
          </div>
        )}
      </div>
    </div>
  );
}
