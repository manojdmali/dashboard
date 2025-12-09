import { useState } from 'react';
import { Palette, Layers, Sparkles, Zap, Eye, EyeOff, RotateCcw, Copy, Trash2 } from 'lucide-react';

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
  opacity: number;
  strokeWidth: number;
  borderRadius: number;
}

interface ChartCustomizerProps {
  chart: ChartConfig;
  onUpdate: (updates: Partial<ChartConfig>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export function ChartCustomizer({ chart, onUpdate, onDuplicate, onDelete }: ChartCustomizerProps) {
  const [activeTab, setActiveTab] = useState<'style' | 'data' | 'effects'>('style');

  const colorPresets = [
    '#06b6d4', '#8b5cf6', '#f59e0b', '#ef4444', '#10b981', 
    '#f97316', '#ec4899', '#6366f1', '#84cc16', '#f43f5e'
  ];

  const themePresets = [
    { name: 'Neon', value: 'neon', colors: ['#06b6d4', '#8b5cf6', '#ec4899'] },
    { name: 'Hologram', value: 'hologram', colors: ['#3b82f6', '#14b8a6', '#10b981'] },
    { name: 'Matrix', value: 'matrix', colors: ['#22c55e', '#65a30d', '#84cc16'] },
    { name: 'Cyber', value: 'cyber', colors: ['#f97316', '#ef4444', '#ec4899'] }
  ];

  return (
    <div className="w-80 bg-slate-900/95 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl">
      {/* Header */}
      <div className="p-4 border-b border-slate-700/50">
        <div className="flex items-center justify-between">
          <h3 className="text-slate-100 font-medium">Chart Customizer</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={onDuplicate}
              className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
              title="Duplicate Chart"
            >
              <Copy className="w-4 h-4 text-slate-400" />
            </button>
            <button
              onClick={onDelete}
              className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
              title="Delete Chart"
            >
              <Trash2 className="w-4 h-4 text-red-400" />
            </button>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="flex mt-4 bg-slate-800/50 rounded-lg p-1">
          {[
            { id: 'style', label: 'Style', icon: Palette },
            { id: 'data', label: 'Data', icon: Layers },
            { id: 'effects', label: 'Effects', icon: Sparkles }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm transition-all ${
                activeTab === tab.id 
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 max-h-96 overflow-y-auto">
        {activeTab === 'style' && (
          <div className="space-y-4">
            {/* Chart Type */}
            <div>
              <label className="block text-slate-300 text-sm mb-2">Chart Type</label>
              <select
                value={chart.type}
                onChange={(e) => onUpdate({ type: e.target.value as any })}
                className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-3 py-2 text-slate-300"
              >
                <option value="line">Line Chart</option>
                <option value="area">Area Chart</option>
                <option value="bar">Bar Chart</option>
                <option value="radial">Radial Chart</option>
                <option value="pie">Pie Chart</option>
                <option value="gauge">Gauge Chart</option>
              </select>
            </div>

            {/* Color Picker */}
            <div>
              <label className="block text-slate-300 text-sm mb-2">Color</label>
              <div className="grid grid-cols-5 gap-2 mb-2">
                {colorPresets.map(color => (
                  <button
                    key={color}
                    onClick={() => onUpdate({ color })}
                    className={`w-8 h-8 rounded-lg border-2 transition-all ${
                      chart.color === color ? 'border-white scale-110' : 'border-slate-600'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <input
                type="color"
                value={chart.color}
                onChange={(e) => onUpdate({ color: e.target.value })}
                className="w-full h-8 bg-slate-800/50 border border-slate-700/30 rounded-lg"
              />
            </div>

            {/* Theme Presets */}
            <div>
              <label className="block text-slate-300 text-sm mb-2">Theme</label>
              <div className="grid grid-cols-2 gap-2">
                {themePresets.map(theme => (
                  <button
                    key={theme.value}
                    onClick={() => onUpdate({ theme: theme.value as any })}
                    className={`p-3 rounded-lg border transition-all ${
                      chart.theme === theme.value 
                        ? 'border-cyan-500/50 bg-cyan-500/10' 
                        : 'border-slate-700/30 bg-slate-800/30 hover:bg-slate-700/30'
                    }`}
                  >
                    <div className="text-slate-300 text-xs font-medium mb-1">{theme.name}</div>
                    <div className="flex gap-1">
                      {theme.colors.map((color, i) => (
                        <div key={i} className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Size */}
            <div>
              <label className="block text-slate-300 text-sm mb-2">Size</label>
              <div className="grid grid-cols-3 gap-2">
                {['small', 'medium', 'large'].map(size => (
                  <button
                    key={size}
                    onClick={() => onUpdate({ size: size as any })}
                    className={`py-2 px-3 rounded-lg text-sm capitalize transition-all ${
                      chart.size === size 
                        ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                        : 'bg-slate-800/30 text-slate-400 border border-slate-700/30 hover:bg-slate-700/30'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Opacity */}
            <div>
              <label className="block text-slate-300 text-sm mb-2">Opacity: {Math.round((chart.opacity || 1) * 100)}%</label>
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.1"
                value={chart.opacity || 1}
                onChange={(e) => onUpdate({ opacity: parseFloat(e.target.value) })}
                className="w-full"
              />
            </div>
          </div>
        )}

        {activeTab === 'data' && (
          <div className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-slate-300 text-sm mb-2">Chart Title</label>
              <input
                type="text"
                value={chart.title}
                onChange={(e) => onUpdate({ title: e.target.value })}
                className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-3 py-2 text-slate-300"
                placeholder="Enter chart title"
              />
            </div>

            {/* Data Key */}
            <div>
              <label className="block text-slate-300 text-sm mb-2">Data Field</label>
              <select
                value={chart.dataKey}
                onChange={(e) => onUpdate({ dataKey: e.target.value })}
                className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-3 py-2 text-slate-300"
              >
                <option value="DCGM_FI_DEV_GPU_UTIL">GPU Utilization</option>
                <option value="DCGM_FI_DEV_GPU_TEMP">Temperature</option>
                <option value="DCGM_FI_DEV_POWER_USAGE">Power Usage</option>
                <option value="DCGM_FI_DEV_FB_USED">Memory Used</option>
                <option value="DCGM_FI_DEV_SM_CLOCK">SM Clock</option>
                <option value="DCGM_FI_DEV_MEM_CLOCK">Memory Clock</option>
              </select>
            </div>

            {/* Stroke Width */}
            <div>
              <label className="block text-slate-300 text-sm mb-2">Line Width: {chart.strokeWidth || 2}px</label>
              <input
                type="range"
                min="1"
                max="8"
                step="1"
                value={chart.strokeWidth || 2}
                onChange={(e) => onUpdate({ strokeWidth: parseInt(e.target.value) })}
                className="w-full"
              />
            </div>
          </div>
        )}

        {activeTab === 'effects' && (
          <div className="space-y-4">
            {/* Toggle Effects */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 text-sm">Gradient Fill</span>
                <button
                  onClick={() => onUpdate({ gradient: !chart.gradient })}
                  className={`w-12 h-6 rounded-full transition-all ${
                    chart.gradient ? 'bg-cyan-500' : 'bg-slate-600'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    chart.gradient ? 'translate-x-6' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-300 text-sm">Glow Effect</span>
                <button
                  onClick={() => onUpdate({ glow: !chart.glow })}
                  className={`w-12 h-6 rounded-full transition-all ${
                    chart.glow ? 'bg-purple-500' : 'bg-slate-600'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    chart.glow ? 'translate-x-6' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-300 text-sm">Animation</span>
                <button
                  onClick={() => onUpdate({ animation: !chart.animation })}
                  className={`w-12 h-6 rounded-full transition-all ${
                    chart.animation ? 'bg-green-500' : 'bg-slate-600'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    chart.animation ? 'translate-x-6' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-300 text-sm">Visible</span>
                <button
                  onClick={() => onUpdate({ visible: !chart.visible })}
                  className={`w-12 h-6 rounded-full transition-all ${
                    chart.visible ? 'bg-blue-500' : 'bg-slate-600'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    chart.visible ? 'translate-x-6' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>
            </div>

            {/* Border Radius */}
            <div>
              <label className="block text-slate-300 text-sm mb-2">Border Radius: {chart.borderRadius || 16}px</label>
              <input
                type="range"
                min="0"
                max="32"
                step="4"
                value={chart.borderRadius || 16}
                onChange={(e) => onUpdate({ borderRadius: parseInt(e.target.value) })}
                className="w-full"
              />
            </div>

            {/* Reset Button */}
            <button
              onClick={() => onUpdate({
                gradient: true,
                glow: true,
                animation: true,
                opacity: 1,
                strokeWidth: 2,
                borderRadius: 16
              })}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-slate-700/50 hover:bg-slate-600/50 border border-slate-600/30 rounded-lg text-slate-300 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Effects
            </button>
          </div>
        )}
      </div>
    </div>
  );
}