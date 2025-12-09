import { useState } from 'react';
import { Grid3X3, Save, Download, Upload, RotateCcw, Layers, Maximize2, Minimize2, Lock, Unlock } from 'lucide-react';

interface ChartConfig {
  id: string;
  type: 'line' | 'area' | 'bar' | 'radial' | 'pie' | 'gauge';
  title: string;
  dataKey: string;
  color: string;
  gradient: boolean;
  glow: boolean;
  animation: boolean;
  size: 'small' | 'medium' | 'large';
  position: { x: number; y: number };
  visible: boolean;
  theme: 'neon' | 'hologram' | 'matrix' | 'cyber';
}

interface LayoutManagerProps {
  charts: ChartConfig[];
  onUpdateCharts: (charts: ChartConfig[]) => void;
}

export function LayoutManager({ charts, onUpdateCharts }: LayoutManagerProps) {
  const [isLocked, setIsLocked] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);

  const presetLayouts = [
    {
      name: 'Dashboard Grid',
      description: '2x2 grid layout',
      apply: () => {
        const gridPositions = [
          { x: 50, y: 100 }, { x: 650, y: 100 },
          { x: 50, y: 450 }, { x: 650, y: 450 }
        ];
        const updatedCharts = charts.map((chart, index) => ({
          ...chart,
          position: gridPositions[index % gridPositions.length],
          size: 'medium' as const
        }));
        onUpdateCharts(updatedCharts);
      }
    },
    {
      name: 'Focus View',
      description: 'One large, others small',
      apply: () => {
        const updatedCharts = charts.map((chart, index) => ({
          ...chart,
          position: index === 0 
            ? { x: 50, y: 100 }
            : { x: 800 + (index - 1) * 200, y: 100 + Math.floor((index - 1) / 2) * 200 },
          size: index === 0 ? 'large' as const : 'small' as const
        }));
        onUpdateCharts(updatedCharts);
      }
    },
    {
      name: 'Vertical Stack',
      description: 'Stacked vertically',
      apply: () => {
        const updatedCharts = charts.map((chart, index) => ({
          ...chart,
          position: { x: 50, y: 100 + index * 300 },
          size: 'medium' as const
        }));
        onUpdateCharts(updatedCharts);
      }
    },
    {
      name: 'Horizontal Flow',
      description: 'Side by side layout',
      apply: () => {
        const updatedCharts = charts.map((chart, index) => ({
          ...chart,
          position: { x: 50 + index * 350, y: 100 },
          size: 'medium' as const
        }));
        onUpdateCharts(updatedCharts);
      }
    }
  ];

  const saveLayout = () => {
    const layout = {
      name: `Layout_${new Date().toISOString().slice(0, 19)}`,
      charts: charts.map(chart => ({
        id: chart.id,
        position: chart.position,
        size: chart.size,
        visible: chart.visible
      }))
    };
    
    const savedLayouts = JSON.parse(localStorage.getItem('gpu_dashboard_layouts') || '[]');
    savedLayouts.push(layout);
    localStorage.setItem('gpu_dashboard_layouts', JSON.stringify(savedLayouts));
    
    // Create download
    const blob = new Blob([JSON.stringify(layout, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${layout.name}.json`;
    a.click();
  };

  const loadLayout = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const layout = JSON.parse(e.target?.result as string);
        const updatedCharts = charts.map(chart => {
          const layoutChart = layout.charts.find((lc: any) => lc.id === chart.id);
          return layoutChart ? { ...chart, ...layoutChart } : chart;
        });
        onUpdateCharts(updatedCharts);
      } catch (error) {
        console.error('Failed to load layout:', error);
      }
    };
    reader.readAsText(file);
  };

  const autoArrange = () => {
    const visibleCharts = charts.filter(c => c.visible);
    const cols = Math.ceil(Math.sqrt(visibleCharts.length));
    const rows = Math.ceil(visibleCharts.length / cols);
    
    const updatedCharts = charts.map(chart => {
      if (!chart.visible) return chart;
      
      const index = visibleCharts.findIndex(c => c.id === chart.id);
      const col = index % cols;
      const row = Math.floor(index / cols);
      
      return {
        ...chart,
        position: {
          x: 50 + col * 400,
          y: 100 + row * 350
        },
        size: 'medium' as const
      };
    });
    
    onUpdateCharts(updatedCharts);
  };

  const resetLayout = () => {
    const updatedCharts = charts.map((chart, index) => ({
      ...chart,
      position: { x: 50 + (index % 3) * 350, y: 100 + Math.floor(index / 3) * 300 },
      size: 'medium' as const,
      visible: true
    }));
    onUpdateCharts(updatedCharts);
  };

  return (
    <div className="w-80 bg-slate-900/95 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl">
      {/* Header */}
      <div className="p-4 border-b border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-lg flex items-center justify-center">
            <Layers className="w-4 h-4 text-blue-400" />
          </div>
          <h3 className="text-slate-100 font-medium">Layout Manager</h3>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {/* Layout Controls */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-slate-300 text-sm">Lock Layout</span>
            <button
              onClick={() => setIsLocked(!isLocked)}
              className={`w-12 h-6 rounded-full transition-all ${
                isLocked ? 'bg-red-500' : 'bg-slate-600'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full transition-transform flex items-center justify-center ${
                isLocked ? 'translate-x-6' : 'translate-x-0.5'
              }`}>
                {isLocked ? <Lock className="w-3 h-3 text-red-500" /> : <Unlock className="w-3 h-3 text-slate-500" />}
              </div>
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-300 text-sm">Show Grid</span>
            <button
              onClick={() => setShowGrid(!showGrid)}
              className={`w-12 h-6 rounded-full transition-all ${
                showGrid ? 'bg-cyan-500' : 'bg-slate-600'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                showGrid ? 'translate-x-6' : 'translate-x-0.5'
              }`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-300 text-sm">Snap to Grid</span>
            <button
              onClick={() => setSnapToGrid(!snapToGrid)}
              className={`w-12 h-6 rounded-full transition-all ${
                snapToGrid ? 'bg-purple-500' : 'bg-slate-600'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                snapToGrid ? 'translate-x-6' : 'translate-x-0.5'
              }`} />
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-2">
          <h4 className="text-slate-300 text-sm font-medium">Quick Actions</h4>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={autoArrange}
              className="flex items-center justify-center gap-2 py-2 px-3 bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700/30 rounded-lg text-slate-300 text-sm transition-colors"
            >
              <Grid3X3 className="w-4 h-4" />
              Auto
            </button>
            <button
              onClick={resetLayout}
              className="flex items-center justify-center gap-2 py-2 px-3 bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700/30 rounded-lg text-slate-300 text-sm transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>
        </div>

        {/* Preset Layouts */}
        <div className="space-y-2">
          <h4 className="text-slate-300 text-sm font-medium">Preset Layouts</h4>
          <div className="space-y-2">
            {presetLayouts.map((layout, index) => (
              <button
                key={index}
                onClick={layout.apply}
                className="w-full text-left p-3 bg-slate-800/30 hover:bg-slate-700/50 border border-slate-700/30 rounded-lg transition-colors"
              >
                <div className="text-slate-300 text-sm font-medium">{layout.name}</div>
                <div className="text-slate-500 text-xs">{layout.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Save/Load */}
        <div className="space-y-2">
          <h4 className="text-slate-300 text-sm font-medium">Save & Load</h4>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={saveLayout}
              className="flex items-center justify-center gap-2 py-2 px-3 bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 rounded-lg text-green-400 text-sm transition-colors"
            >
              <Save className="w-4 h-4" />
              Save
            </button>
            <label className="flex items-center justify-center gap-2 py-2 px-3 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 rounded-lg text-blue-400 text-sm transition-colors cursor-pointer">
              <Upload className="w-4 h-4" />
              Load
              <input
                type="file"
                accept=".json"
                onChange={loadLayout}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Chart List */}
        <div className="space-y-2">
          <h4 className="text-slate-300 text-sm font-medium">Charts ({charts.length})</h4>
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {charts.map(chart => (
              <div key={chart.id} className="flex items-center justify-between p-2 bg-slate-800/30 rounded-lg">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: chart.color }}
                  />
                  <span className="text-slate-300 text-xs">{chart.title}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 text-xs">{chart.size}</span>
                  {chart.visible ? (
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                  ) : (
                    <div className="w-2 h-2 bg-slate-500 rounded-full" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}