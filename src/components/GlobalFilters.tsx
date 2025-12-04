import { useState, useEffect, useRef } from 'react';
import { Server, Layers, Cpu, X, Search, CheckCircle2 } from 'lucide-react';

interface FilterState {
  dataCenter: string;
  rack: string;
  gpu: string;
}

interface GlobalFiltersProps {
  onFilterChange: (filters: FilterState) => void;
  isOpen?: boolean;
  onToggle?: (isOpen: boolean) => void;
}

export function GlobalFilters({ onFilterChange, isOpen, onToggle }: GlobalFiltersProps) {
  const [filters, setFilters] = useState<FilterState>({
    dataCenter: 'all',
    rack: 'all',
    gpu: 'all',
  });

  const [searchDC, setSearchDC] = useState('');
  const [searchRack, setSearchRack] = useState('');
  const [searchGPU, setSearchGPU] = useState('');

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onToggle?.(false);
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
      return () => {
        document.removeEventListener('keydown', handleEscape);
        document.body.style.overflow = 'unset';
      };
    }
  }, [isOpen, onToggle]);

  const dataCenters = [
    { id: 'all', name: 'All Data Centers' },
    { id: 'dc1', name: 'DC1 - US East', location: 'Virginia', gpuCount: 96, status: 'healthy' },
    { id: 'dc2', name: 'DC2 - US West', location: 'Oregon', gpuCount: 64, status: 'healthy' },
    { id: 'dc3', name: 'DC3 - EU Central', location: 'Frankfurt', gpuCount: 48, status: 'healthy' },
    { id: 'dc4', name: 'DC4 - Asia Pacific', location: 'Singapore', gpuCount: 32, status: 'healthy' },
    { id: 'dc5', name: 'DC5 - US Central', location: 'Iowa', gpuCount: 80, status: 'healthy' },
    { id: 'dc6', name: 'DC6 - EU West', location: 'Ireland', gpuCount: 56, status: 'warning' },
    { id: 'dc7', name: 'DC7 - Asia East', location: 'Tokyo', gpuCount: 72, status: 'healthy' },
    { id: 'dc8', name: 'DC8 - South America', location: 'São Paulo', gpuCount: 40, status: 'healthy' },
  ];

  const racks: Record<string, any[]> = {
    all: [{ id: 'all', name: 'All Racks' }],
    dc1: [
      { id: 'all', name: 'All Racks' },
      { id: 'rack-a1', name: 'Rack A1', gpuCount: 24, status: 'healthy', power: '12.5 kW' },
      { id: 'rack-a2', name: 'Rack A2', gpuCount: 24, status: 'healthy', power: '11.8 kW' },
      { id: 'rack-a3', name: 'Rack A3', gpuCount: 24, status: 'warning', power: '13.2 kW' },
      { id: 'rack-a4', name: 'Rack A4', gpuCount: 24, status: 'healthy', power: '12.1 kW' },
    ],
    dc2: [
      { id: 'all', name: 'All Racks' },
      { id: 'rack-b1', name: 'Rack B1', gpuCount: 16, status: 'healthy', power: '8.5 kW' },
      { id: 'rack-b2', name: 'Rack B2', gpuCount: 16, status: 'healthy', power: '8.2 kW' },
      { id: 'rack-b3', name: 'Rack B3', gpuCount: 16, status: 'healthy', power: '8.7 kW' },
      { id: 'rack-b4', name: 'Rack B4', gpuCount: 16, status: 'healthy', power: '8.3 kW' },
    ],
    dc3: [
      { id: 'all', name: 'All Racks' },
      { id: 'rack-c1', name: 'Rack C1', gpuCount: 16, status: 'healthy', power: '9.1 kW' },
      { id: 'rack-c2', name: 'Rack C2', gpuCount: 16, status: 'healthy', power: '8.9 kW' },
      { id: 'rack-c3', name: 'Rack C3', gpuCount: 16, status: 'healthy', power: '9.3 kW' },
    ],
    dc4: [
      { id: 'all', name: 'All Racks' },
      { id: 'rack-d1', name: 'Rack D1', gpuCount: 16, status: 'healthy', power: '8.8 kW' },
      { id: 'rack-d2', name: 'Rack D2', gpuCount: 16, status: 'healthy', power: '8.6 kW' },
    ],
    dc5: [
      { id: 'all', name: 'All Racks' },
      { id: 'rack-e1', name: 'Rack E1', gpuCount: 20, status: 'healthy', power: '10.5 kW' },
      { id: 'rack-e2', name: 'Rack E2', gpuCount: 20, status: 'healthy', power: '10.2 kW' },
      { id: 'rack-e3', name: 'Rack E3', gpuCount: 20, status: 'healthy', power: '10.8 kW' },
      { id: 'rack-e4', name: 'Rack E4', gpuCount: 20, status: 'healthy', power: '10.3 kW' },
    ],
    dc6: [
      { id: 'all', name: 'All Racks' },
      { id: 'rack-f1', name: 'Rack F1', gpuCount: 14, status: 'healthy', power: '7.5 kW' },
      { id: 'rack-f2', name: 'Rack F2', gpuCount: 14, status: 'warning', power: '7.8 kW' },
      { id: 'rack-f3', name: 'Rack F3', gpuCount: 14, status: 'healthy', power: '7.2 kW' },
      { id: 'rack-f4', name: 'Rack F4', gpuCount: 14, status: 'healthy', power: '7.6 kW' },
    ],
    dc7: [
      { id: 'all', name: 'All Racks' },
      { id: 'rack-g1', name: 'Rack G1', gpuCount: 18, status: 'healthy', power: '9.8 kW' },
      { id: 'rack-g2', name: 'Rack G2', gpuCount: 18, status: 'healthy', power: '9.5 kW' },
      { id: 'rack-g3', name: 'Rack G3', gpuCount: 18, status: 'healthy', power: '9.9 kW' },
      { id: 'rack-g4', name: 'Rack G4', gpuCount: 18, status: 'healthy', power: '9.6 kW' },
    ],
    dc8: [
      { id: 'all', name: 'All Racks' },
      { id: 'rack-h1', name: 'Rack H1', gpuCount: 10, status: 'healthy', power: '6.5 kW' },
      { id: 'rack-h2', name: 'Rack H2', gpuCount: 10, status: 'healthy', power: '6.2 kW' },
      { id: 'rack-h3', name: 'Rack H3', gpuCount: 10, status: 'healthy', power: '6.8 kW' },
      { id: 'rack-h4', name: 'Rack H4', gpuCount: 10, status: 'healthy', power: '6.3 kW' },
    ],
  };

  const gpus: Record<string, any[]> = {
    all: [{ id: 'all', name: 'All GPUs' }],
    'rack-a1': [
      { id: 'all', name: 'All GPUs' },
      ...Array.from({ length: 24 }, (_, i) => ({
        id: `gpu-a1-${i}`,
        name: `GPU-A1-${String(i).padStart(2, '0')}`,
        model: 'NVIDIA A100-SXM4-40GB',
        uuid: `GPU-${Math.random().toString(36).substring(2, 8)}`,
        status: i === 12 ? 'warning' : 'healthy',
        util: Math.floor(Math.random() * 50 + 40),
        temp: Math.floor(Math.random() * 15 + 65),
      })),
    ],
    'rack-a2': [
      { id: 'all', name: 'All GPUs' },
      ...Array.from({ length: 24 }, (_, i) => ({
        id: `gpu-a2-${i}`,
        name: `GPU-A2-${String(i).padStart(2, '0')}`,
        model: 'NVIDIA A100-SXM4-40GB',
        uuid: `GPU-${Math.random().toString(36).substring(2, 8)}`,
        status: 'healthy',
        util: Math.floor(Math.random() * 50 + 40),
        temp: Math.floor(Math.random() * 15 + 65),
      })),
    ],
    'rack-a3': [
      { id: 'all', name: 'All GPUs' },
      ...Array.from({ length: 24 }, (_, i) => ({
        id: `gpu-a3-${i}`,
        name: `GPU-A3-${String(i).padStart(2, '0')}`,
        model: 'NVIDIA RTX 4090',
        uuid: `GPU-${Math.random().toString(36).substring(2, 8)}`,
        status: i === 5 || i === 8 ? 'warning' : 'healthy',
        util: Math.floor(Math.random() * 50 + 40),
        temp: Math.floor(Math.random() * 15 + 65),
      })),
    ],
    'rack-a4': [
      { id: 'all', name: 'All GPUs' },
      ...Array.from({ length: 24 }, (_, i) => ({
        id: `gpu-a4-${i}`,
        name: `GPU-A4-${String(i).padStart(2, '0')}`,
        model: 'NVIDIA H100-PCIe-80GB',
        uuid: `GPU-${Math.random().toString(36).substring(2, 8)}`,
        status: 'healthy',
        util: Math.floor(Math.random() * 50 + 40),
        temp: Math.floor(Math.random() * 15 + 65),
      })),
    ],
    'rack-b1': [
      { id: 'all', name: 'All GPUs' },
      ...Array.from({ length: 16 }, (_, i) => ({
        id: `gpu-b1-${i}`,
        name: `GPU-B1-${String(i).padStart(2, '0')}`,
        model: 'NVIDIA A100-SXM4-40GB',
        uuid: `GPU-${Math.random().toString(36).substring(2, 8)}`,
        status: 'healthy',
        util: Math.floor(Math.random() * 50 + 40),
        temp: Math.floor(Math.random() * 15 + 65),
      })),
    ],
    'rack-b2': [
      { id: 'all', name: 'All GPUs' },
      ...Array.from({ length: 16 }, (_, i) => ({
        id: `gpu-b2-${i}`,
        name: `GPU-B2-${String(i).padStart(2, '0')}`,
        model: 'NVIDIA A100-SXM4-40GB',
        uuid: `GPU-${Math.random().toString(36).substring(2, 8)}`,
        status: 'healthy',
        util: Math.floor(Math.random() * 50 + 40),
        temp: Math.floor(Math.random() * 15 + 65),
      })),
    ],
    'rack-b3': [
      { id: 'all', name: 'All GPUs' },
      ...Array.from({ length: 16 }, (_, i) => ({
        id: `gpu-b3-${i}`,
        name: `GPU-B3-${String(i).padStart(2, '0')}`,
        model: 'NVIDIA H100-SXM4-80GB',
        uuid: `GPU-${Math.random().toString(36).substring(2, 8)}`,
        status: 'healthy',
        util: Math.floor(Math.random() * 50 + 40),
        temp: Math.floor(Math.random() * 15 + 65),
      })),
    ],
    'rack-b4': [
      { id: 'all', name: 'All GPUs' },
      ...Array.from({ length: 16 }, (_, i) => ({
        id: `gpu-b4-${i}`,
        name: `GPU-B4-${String(i).padStart(2, '0')}`,
        model: 'AMD MI300X',
        uuid: `GPU-${Math.random().toString(36).substring(2, 8)}`,
        status: 'healthy',
        util: Math.floor(Math.random() * 50 + 40),
        temp: Math.floor(Math.random() * 15 + 65),
      })),
    ],
    'rack-c1': [
      { id: 'all', name: 'All GPUs' },
      ...Array.from({ length: 16 }, (_, i) => ({
        id: `gpu-c1-${i}`,
        name: `GPU-C1-${String(i).padStart(2, '0')}`,
        model: 'NVIDIA A100-SXM4-40GB',
        uuid: `GPU-${Math.random().toString(36).substring(2, 8)}`,
        status: 'healthy',
        util: Math.floor(Math.random() * 50 + 40),
        temp: Math.floor(Math.random() * 15 + 65),
      })),
    ],
    'rack-c2': [
      { id: 'all', name: 'All GPUs' },
      ...Array.from({ length: 16 }, (_, i) => ({
        id: `gpu-c2-${i}`,
        name: `GPU-C2-${String(i).padStart(2, '0')}`,
        model: 'NVIDIA RTX 4090',
        uuid: `GPU-${Math.random().toString(36).substring(2, 8)}`,
        status: 'healthy',
        util: Math.floor(Math.random() * 50 + 40),
        temp: Math.floor(Math.random() * 15 + 65),
      })),
    ],
    'rack-c3': [
      { id: 'all', name: 'All GPUs' },
      ...Array.from({ length: 16 }, (_, i) => ({
        id: `gpu-c3-${i}`,
        name: `GPU-C3-${String(i).padStart(2, '0')}`,
        model: 'NVIDIA H100-PCIe-80GB',
        uuid: `GPU-${Math.random().toString(36).substring(2, 8)}`,
        status: 'healthy',
        util: Math.floor(Math.random() * 50 + 40),
        temp: Math.floor(Math.random() * 15 + 65),
      })),
    ],
  };

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    const newFilters = { ...filters, [key]: value };
    
    // Reset dependent filters
    if (key === 'dataCenter') {
      newFilters.rack = 'all';
      newFilters.gpu = 'all';
    } else if (key === 'rack') {
      newFilters.gpu = 'all';
    }
    
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    const clearedFilters = {
      dataCenter: 'all',
      rack: 'all',
      gpu: 'all',
    };
    setFilters(clearedFilters);
    onFilterChange(clearedFilters);
    setSearchDC('');
    setSearchRack('');
    setSearchGPU('');
  };

  const hasActiveFilters = filters.dataCenter !== 'all' || filters.rack !== 'all' || filters.gpu !== 'all';

  const currentRacks = racks[filters.dataCenter] || racks.all;
  const currentGPUs = gpus[filters.rack] || gpus.all;

  const selectedDataCenter = dataCenters.find(dc => dc.id === filters.dataCenter);
  const selectedRack = currentRacks.find(r => r.id === filters.rack);
  const selectedGPU = currentGPUs.find(g => g.id === filters.gpu);

  // Filter based on search
  const filteredDataCenters = dataCenters.filter(dc => 
    dc.name.toLowerCase().includes(searchDC.toLowerCase()) ||
    (dc.location && dc.location.toLowerCase().includes(searchDC.toLowerCase()))
  );

  const filteredRacks = currentRacks.filter(rack =>
    rack.name.toLowerCase().includes(searchRack.toLowerCase())
  );

  const filteredGPUs = currentGPUs.filter(gpu =>
    gpu.name.toLowerCase().includes(searchGPU.toLowerCase()) ||
    (gpu.model && gpu.model.toLowerCase().includes(searchGPU.toLowerCase())) ||
    (gpu.uuid && gpu.uuid.toLowerCase().includes(searchGPU.toLowerCase()))
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-500';
      case 'warning': return 'bg-yellow-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-slate-500';
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop overlay */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998]"
        onClick={() => onToggle?.(false)}
      />
      
      {/* Fullscreen Filter Panel */}
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-6">
        <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-7xl max-h-[95vh] flex flex-col">
          
          {/* Header - Fixed */}
          <div className="p-6 border-b border-slate-800/50 flex-shrink-0 bg-slate-950/50">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-slate-100 text-2xl mb-1 flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 rounded-xl flex items-center justify-center border border-cyan-500/30">
                    <Server className="w-5 h-5 text-cyan-400" />
                  </div>
                  Filter GPU Resources
                </h3>
                <p className="text-slate-400 text-sm">Select data center, rack, and GPU to filter monitoring data</p>
              </div>
              <button
                onClick={() => onToggle?.(false)}
                className="p-3 hover:bg-slate-800/50 rounded-xl transition-colors"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>

            {/* Active Filters Summary */}
            {hasActiveFilters && (
              <div className="flex items-center gap-3 p-4 bg-slate-800/30 border border-slate-700/30 rounded-xl">
                <div className="text-slate-400 text-sm">Active Filters:</div>
                <div className="flex flex-wrap gap-2">
                  {filters.dataCenter !== 'all' && selectedDataCenter && (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/20 border border-cyan-500/30 rounded-lg text-sm">
                      <Server className="w-3 h-3 text-cyan-400" />
                      <span className="text-cyan-400">{selectedDataCenter.name}</span>
                      <button
                        onClick={() => handleFilterChange('dataCenter', 'all')}
                        className="hover:bg-cyan-500/30 rounded p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                  {filters.rack !== 'all' && selectedRack && (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-500/20 border border-purple-500/30 rounded-lg text-sm">
                      <Layers className="w-3 h-3 text-purple-400" />
                      <span className="text-purple-400">{selectedRack.name}</span>
                      <button
                        onClick={() => handleFilterChange('rack', 'all')}
                        className="hover:bg-purple-500/30 rounded p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                  {filters.gpu !== 'all' && selectedGPU && (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/20 border border-blue-500/30 rounded-lg text-sm">
                      <Cpu className="w-3 h-3 text-blue-400" />
                      <span className="text-blue-400">{selectedGPU.name}</span>
                      <button
                        onClick={() => handleFilterChange('gpu', 'all')}
                        className="hover:bg-blue-500/30 rounded p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                  <button
                    onClick={clearFilters}
                    className="px-3 py-1.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors border border-red-500/30"
                  >
                    Clear All
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Content - Scrollable */}
          <div className="flex-1 overflow-hidden p-6" style={{ maxHeight: 'calc(95vh - 300px)' }}>
            <div className="grid grid-cols-3 gap-6 h-full">
              
              {/* Data Center Filter */}
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between mb-3">
                  <label className="flex items-center gap-2 text-slate-300 text-sm">
                    <Server className="w-4 h-4 text-cyan-400" />
                    Data Center ({filteredDataCenters.length})
                  </label>
                </div>
                
                {/* Search */}
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search data centers..."
                    value={searchDC}
                    onChange={(e) => setSearchDC(e.target.value)}
                    className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                  />
                </div>

                <div className="space-y-2 pr-2 custom-scrollbar" style={{ height: 'calc(95vh - 450px)', overflowY: 'scroll' }}>
                  {filteredDataCenters.map((dc) => (
                    <button
                      key={dc.id}
                      onClick={() => handleFilterChange('dataCenter', dc.id)}
                      className={`w-full text-left p-3 rounded-lg transition-all border ${
                        filters.dataCenter === dc.id
                          ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 border-cyan-500/50 shadow-lg shadow-cyan-500/10'
                          : 'bg-slate-800/30 border-slate-700/30 hover:bg-slate-700/30 hover:border-slate-600/30'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          {filters.dataCenter === dc.id && (
                            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                          )}
                          <span className={`text-sm ${filters.dataCenter === dc.id ? 'text-cyan-400' : 'text-slate-100'}`}>
                            {dc.name}
                          </span>
                        </div>
                        {dc.status && (
                          <div className={`w-2 h-2 rounded-full ${getStatusColor(dc.status)}`}></div>
                        )}
                      </div>
                      {dc.location && (
                        <div className="text-xs text-slate-500 mb-1">{dc.location}</div>
                      )}
                      {dc.gpuCount && (
                        <div className="text-xs text-slate-600">
                          {dc.gpuCount} GPUs available
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rack Filter */}
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between mb-3">
                  <label className="flex items-center gap-2 text-slate-300 text-sm">
                    <Layers className="w-4 h-4 text-purple-400" />
                    Rack ({filteredRacks.length})
                  </label>
                </div>

                {/* Search */}
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search racks..."
                    value={searchRack}
                    onChange={(e) => setSearchRack(e.target.value)}
                    className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500/50"
                  />
                </div>
                
                <div className="space-y-2 pr-2 custom-scrollbar" style={{ height: 'calc(95vh - 450px)', overflowY: 'scroll' }}>
                  {filteredRacks.map((rack) => (
                    <button
                      key={rack.id}
                      onClick={() => handleFilterChange('rack', rack.id)}
                      disabled={filters.dataCenter === 'all' && rack.id !== 'all'}
                      className={`w-full text-left p-3 rounded-lg transition-all border ${
                        filters.rack === rack.id
                          ? 'bg-gradient-to-r from-purple-500/20 to-pink-600/20 border-purple-500/50 shadow-lg shadow-purple-500/10'
                          : filters.dataCenter === 'all' && rack.id !== 'all'
                          ? 'bg-slate-800/20 border-slate-700/20 text-slate-600 cursor-not-allowed'
                          : 'bg-slate-800/30 border-slate-700/30 hover:bg-slate-700/30 hover:border-slate-600/30'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          {filters.rack === rack.id && (
                            <CheckCircle2 className="w-4 h-4 text-purple-400" />
                          )}
                          <span className={`text-sm ${
                            filters.rack === rack.id ? 'text-purple-400' : 
                            filters.dataCenter === 'all' && rack.id !== 'all' ? 'text-slate-600' : 'text-slate-100'
                          }`}>
                            {rack.name}
                          </span>
                        </div>
                        {rack.status && rack.id !== 'all' && (
                          <div className={`w-2 h-2 rounded-full ${getStatusColor(rack.status)}`}></div>
                        )}
                      </div>
                      {rack.power && (
                        <div className="text-xs text-slate-500 mb-1">Power: {rack.power}</div>
                      )}
                      {rack.gpuCount && (
                        <div className="text-xs text-slate-600">
                          {rack.gpuCount} GPUs
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* GPU Filter */}
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between mb-3">
                  <label className="flex items-center gap-2 text-slate-300 text-sm">
                    <Cpu className="w-4 h-4 text-blue-400" />
                    GPU Device ({filteredGPUs.length})
                  </label>
                </div>

                {/* Search */}
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search GPUs..."
                    value={searchGPU}
                    onChange={(e) => setSearchGPU(e.target.value)}
                    className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
                  />
                </div>
                
                <div className="space-y-2 pr-2 custom-scrollbar" style={{ height: 'calc(95vh - 450px)', overflowY: 'scroll' }}>
                  {filteredGPUs.map((gpu) => (
                    <button
                      key={gpu.id}
                      onClick={() => handleFilterChange('gpu', gpu.id)}
                      disabled={filters.rack === 'all' && gpu.id !== 'all'}
                      className={`w-full text-left p-3 rounded-lg transition-all border ${
                        filters.gpu === gpu.id
                          ? 'bg-gradient-to-r from-blue-500/20 to-cyan-600/20 border-blue-500/50 shadow-lg shadow-blue-500/10'
                          : filters.rack === 'all' && gpu.id !== 'all'
                          ? 'bg-slate-800/20 border-slate-700/20 text-slate-600 cursor-not-allowed'
                          : 'bg-slate-800/30 border-slate-700/30 hover:bg-slate-700/30 hover:border-slate-600/30'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          {filters.gpu === gpu.id && (
                            <CheckCircle2 className="w-4 h-4 text-blue-400" />
                          )}
                          <span className={`text-sm ${
                            filters.gpu === gpu.id ? 'text-blue-400' : 
                            filters.rack === 'all' && gpu.id !== 'all' ? 'text-slate-600' : 'text-slate-100'
                          }`}>
                            {gpu.name}
                          </span>
                        </div>
                        {gpu.status && gpu.status !== 'all' && (
                          <div className={`w-2 h-2 rounded-full ${getStatusColor(gpu.status)}`}></div>
                        )}
                      </div>
                      {gpu.model && (
                        <div className="text-xs text-slate-500 mb-1">{gpu.model}</div>
                      )}
                      {gpu.uuid && (
                        <div className="text-xs text-slate-600 mb-1">UUID: {gpu.uuid}</div>
                      )}
                      {gpu.util !== undefined && gpu.temp !== undefined && (
                        <div className="flex items-center gap-3 text-xs">
                          <span className="text-cyan-400">Util: {gpu.util}%</span>
                          <span className="text-orange-400">Temp: {gpu.temp}°C</span>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Footer - Fixed */}
          <div className="p-6 border-t border-slate-800/50 flex items-center justify-between flex-shrink-0 bg-slate-950/50">
            <div className="text-sm text-slate-400">
              {hasActiveFilters ? (
                <span>
                  Filtering: <span className="text-cyan-400">{selectedDataCenter?.name || 'All DCs'}</span>
                  {filters.rack !== 'all' && <> → <span className="text-purple-400">{selectedRack?.name}</span></>}
                  {filters.gpu !== 'all' && <> → <span className="text-blue-400">{selectedGPU?.name}</span></>}
                </span>
              ) : (
                'No filters applied - showing all resources'
              )}
            </div>
            <div className="flex gap-3">
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="px-6 py-2.5 bg-slate-800/50 text-slate-300 border border-slate-700/30 rounded-xl hover:bg-slate-700/50 transition-all"
                >
                  Clear All Filters
                </button>
              )}
              <button
                onClick={() => onToggle?.(false)}
                className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl hover:shadow-lg hover:shadow-cyan-500/20 transition-all"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}