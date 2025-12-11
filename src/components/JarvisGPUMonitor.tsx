import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Cpu, Zap, Activity, Thermometer, HardDrive, Clock } from 'lucide-react';
import { toast } from 'sonner';

interface GPUData {
  timestamp: number;
  utilization: number;
  temperature: number;
  power: number;
  memory: number;
  clockSpeed: number;
}

export function JarvisGPUMonitor() {
  const mainChartRef = useRef<SVGSVGElement>(null);
  const radarRef = useRef<SVGSVGElement>(null);
  const waveformRef = useRef<SVGSVGElement>(null);
  const [data, setData] = useState<GPUData[]>([]);
  const [currentMetrics, setCurrentMetrics] = useState({
    utilization: 0,
    temperature: 0,
    power: 0,
    memory: 0,
    clockSpeed: 0
  });
  const [scanLine, setScanLine] = useState(0);
  const [rotation, setRotation] = useState({ x: 45, y: 20 });
  const [zoom, setZoom] = useState(1);
  const [showValues, setShowValues] = useState(true);
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);

  const influxConfig = {
    url: import.meta.env.VITE_INFLUXDB_URL || 'http://174.141.238.57:8086',
    token: import.meta.env.VITE_INFLUXDB_TOKEN || '',
    org: import.meta.env.VITE_INFLUXDB_ORG || 'admin',
    bucket: 'telegraf',
    host: 'ESDS-70-H100-Node-1',
    index: '0'
  };

  const fetchInfluxData = async (field: string, range: string = '-1h') => {
    try {
      const query = `from(bucket: "${influxConfig.bucket}")
  |> range(start: ${range})
  |> filter(fn: (r) => r._measurement == "nvidia_smi" and r.host == "${influxConfig.host}" and r.index == "${influxConfig.index}" and r._field == "${field}")`;

      const response = await fetch(`${influxConfig.url}/api/v2/query?org=${influxConfig.org}`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${influxConfig.token}`,
          'Content-Type': 'application/vnd.flux',
          'Accept': 'application/csv',
        },
        body: query,
      });

      if (!response.ok) throw new Error('InfluxDB query failed');

      const csvData = await response.text();
      const lines = csvData.split('\n').filter(line => line.trim() && !line.startsWith('#'));
      if (lines.length < 2) return [];

      const headers = lines[0].split(',').map(h => h.trim());
      const data: any[] = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        const row: any = {};
        headers.forEach((header, index) => {
          if (header === '_time') row.time = new Date(values[index]?.trim());
          else if (header === '_value') row.value = parseFloat(values[index]?.trim());
        });
        if (row.time && !isNaN(row.value)) data.push(row);
      }
      return data;
    } catch (error) {
      console.error(`Failed to fetch ${field}:`, error);
      return [];
    }
  };

  // Fetch initial data from InfluxDB
  useEffect(() => {
    const loadData = async () => {
      try {
        const [utilData, tempData, powerData, memData, clockData] = await Promise.all([
          fetchInfluxData('utilization_gpu'),
          fetchInfluxData('temperature_gpu'),
          fetchInfluxData('power_draw'),
          fetchInfluxData('memory_used'),
          fetchInfluxData('clocks_current_sm')
        ]);

        const combinedData: GPUData[] = [];
        const maxLen = Math.max(utilData.length, tempData.length, powerData.length, memData.length, clockData.length);
        
        for (let i = 0; i < Math.min(maxLen, 60); i++) {
          combinedData.push({
            timestamp: utilData[i]?.time?.getTime() || Date.now() - (60 - i) * 1000,
            utilization: utilData[i]?.value || 0,
            temperature: tempData[i]?.value || 0,
            power: powerData[i]?.value || 0,
            memory: memData[i]?.value ? (memData[i].value / 1024) : 0,
            clockSpeed: clockData[i]?.value || 0
          });
        }

        if (combinedData.length > 0) {
          setData(combinedData);
          const latest = combinedData[combinedData.length - 1];
          setCurrentMetrics({
            utilization: latest.utilization,
            temperature: latest.temperature,
            power: latest.power,
            memory: latest.memory,
            clockSpeed: latest.clockSpeed
          });
          toast.success('Connected to InfluxDB');
        }
      } catch (error) {
        console.error('Failed to load InfluxDB data:', error);
        toast.error('Failed to connect to InfluxDB');
      }
    };
    loadData();
  }, []);

  // Update data from InfluxDB
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const [utilData, tempData, powerData, memData, clockData] = await Promise.all([
          fetchInfluxData('utilization_gpu', '-5m'),
          fetchInfluxData('temperature_gpu', '-5m'),
          fetchInfluxData('power_draw', '-5m'),
          fetchInfluxData('memory_used', '-5m'),
          fetchInfluxData('clocks_current_sm', '-5m')
        ]);

        if (utilData.length > 0) {
          const latest = {
            timestamp: utilData[utilData.length - 1]?.time?.getTime() || Date.now(),
            utilization: utilData[utilData.length - 1]?.value || 0,
            temperature: tempData[tempData.length - 1]?.value || 0,
            power: powerData[powerData.length - 1]?.value || 0,
            memory: memData[memData.length - 1]?.value ? (memData[memData.length - 1].value / 1024) : 0,
            clockSpeed: clockData[clockData.length - 1]?.value || 0
          };

          setData(prev => {
            const newData = [...prev.slice(1), latest];
            return newData;
          });

          setCurrentMetrics({
            utilization: latest.utilization,
            temperature: latest.temperature,
            power: latest.power,
            memory: latest.memory,
            clockSpeed: latest.clockSpeed
          });
        }
      } catch (error) {
        console.error('Failed to update data:', error);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const rotateLeft = () => setRotation(prev => ({ ...prev, y: prev.y - 15 }));
  const rotateRight = () => setRotation(prev => ({ ...prev, y: prev.y + 15 }));
  const rotateUp = () => setRotation(prev => ({ ...prev, x: Math.max(0, prev.x - 15) }));
  const rotateDown = () => setRotation(prev => ({ ...prev, x: Math.min(90, prev.x + 15) }));
  const zoomIn = () => setZoom(prev => Math.min(2.5, prev + 0.2));
  const zoomOut = () => setZoom(prev => Math.max(0.5, prev - 0.2));
  const resetView = () => { setRotation({ x: 45, y: 20 }); setZoom(1); };

  // Main 3D Chart with rotation and zoom
  useEffect(() => {
    if (!mainChartRef.current || data.length === 0) return;

    const svg = d3.select(mainChartRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 60, right: 40, bottom: 60, left: 80 };
    const width = mainChartRef.current.clientWidth - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left + width/2},${margin.top + height/2})`);

    // Defs for effects
    const defs = svg.append('defs');

    // Cyan glow
    const glowFilter = defs.append('filter').attr('id', 'glow');
    glowFilter.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'coloredBlur');
    const feMerge = glowFilter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Holographic gradient
    const gradient = defs.append('linearGradient')
      .attr('id', 'holoGradient')
      .attr('x1', '0%').attr('y1', '0%')
      .attr('x2', '0%').attr('y2', '100%');
    gradient.append('stop').attr('offset', '0%').attr('stop-color', '#00f0ff').attr('stop-opacity', 0.9);
    gradient.append('stop').attr('offset', '50%').attr('stop-color', '#00d4ff').attr('stop-opacity', 0.6);
    gradient.append('stop').attr('offset', '100%').attr('stop-color', '#0080ff').attr('stop-opacity', 0.2);

    // 3D projection function
    const project3D = (x: number, y: number, z: number) => {
      const radX = (rotation.x * Math.PI) / 180;
      const radY = (rotation.y * Math.PI) / 180;
      
      // Rotate around Y axis
      let x1 = x * Math.cos(radY) - z * Math.sin(radY);
      let z1 = x * Math.sin(radY) + z * Math.cos(radY);
      
      // Rotate around X axis
      let y1 = y * Math.cos(radX) - z1 * Math.sin(radX);
      let z2 = y * Math.sin(radX) + z1 * Math.cos(radX);
      
      // Apply zoom and perspective
      const perspective = 600;
      const scale = (perspective / (perspective + z2)) * zoom;
      
      return {
        x: x1 * scale,
        y: y1 * scale,
        z: z2
      };
    };

    // Scales
    const xScale = d3.scaleLinear().domain([0, data.length - 1]).range([-width/2, width/2]);
    const yScale = d3.scaleLinear().domain([0, 100]).range([height/2, -height/2]);

    // Grid with 3D
    const gridLines = d3.range(0, 101, 20);
    gridLines.forEach(val => {
      const points = d3.range(0, data.length, 5).map(i => {
        const proj = project3D(xScale(i), yScale(val), 0);
        return [proj.x, proj.y];
      });
      
      g.append('path')
        .datum(points)
        .attr('d', d3.line())
        .attr('fill', 'none')
        .attr('stroke', '#00f0ff')
        .attr('stroke-width', 0.5)
        .attr('opacity', 0.2);
    });

    // Vertical grid
    d3.range(0, data.length, 10).forEach(i => {
      const p1 = project3D(xScale(i), yScale(0), 0);
      const p2 = project3D(xScale(i), yScale(100), 0);
      g.append('line')
        .attr('x1', p1.x).attr('y1', p1.y)
        .attr('x2', p2.x).attr('y2', p2.y)
        .attr('stroke', '#00f0ff')
        .attr('stroke-width', 0.5)
        .attr('opacity', 0.2);
    });

    // 3D Area
    const areaData = data.map((d, i) => {
      const proj = project3D(xScale(i), yScale(d.utilization), 0);
      const projBase = project3D(xScale(i), yScale(0), 0);
      return { x: proj.x, y: proj.y, y0: projBase.y, z: proj.z };
    });

    // Sort by z-depth for proper rendering
    const sortedData = [...areaData].sort((a, b) => b.z - a.z);

    const area = d3.area<typeof areaData[0]>()
      .x(d => d.x)
      .y0(d => d.y0)
      .y1(d => d.y)
      .curve(d3.curveCatmullRom);

    g.append('path')
      .datum(areaData)
      .attr('fill', 'url(#holoGradient)')
      .attr('d', area)
      .attr('filter', 'url(#glow)');

    // 3D Line
    const line = d3.line<typeof areaData[0]>()
      .x(d => d.x)
      .y(d => d.y)
      .curve(d3.curveCatmullRom);

    g.append('path')
      .datum(areaData)
      .attr('fill', 'none')
      .attr('stroke', '#00f0ff')
      .attr('stroke-width', 3)
      .attr('d', line)
      .attr('filter', 'url(#glow)');

    // Data points with values
    areaData.forEach((d, i) => {
      if (i % 3 === 0) {
        const pointGroup = g.append('g').attr('class', 'data-point');
        
        // Point circle
        pointGroup.append('circle')
          .attr('cx', d.x)
          .attr('cy', d.y)
          .attr('r', hoveredPoint === i ? 6 * zoom : 4 * zoom)
          .attr('fill', hoveredPoint === i ? '#00ff88' : '#00f0ff')
          .attr('stroke', '#fff')
          .attr('stroke-width', hoveredPoint === i ? 2 : 1)
          .attr('opacity', 0.9)
          .attr('filter', 'url(#glow)')
          .style('cursor', 'pointer');
        
        // Value label (always visible if showValues is true)
        if (showValues || hoveredPoint === i) {
          pointGroup.append('text')
            .attr('x', d.x)
            .attr('y', d.y - 12 * zoom)
            .attr('text-anchor', 'middle')
            .attr('fill', hoveredPoint === i ? '#00ff88' : '#00f0ff')
            .attr('font-size', hoveredPoint === i ? '14px' : '11px')
            .attr('font-weight', hoveredPoint === i ? 'bold' : 'normal')
            .attr('filter', 'url(#glow)')
            .text(`${data[i].utilization.toFixed(1)}%`);
        }
        
        // Additional info on hover
        if (hoveredPoint === i) {
          pointGroup.append('text')
            .attr('x', d.x)
            .attr('y', d.y + 20 * zoom)
            .attr('text-anchor', 'middle')
            .attr('fill', '#00ff88')
            .attr('font-size', '10px')
            .text(`${data[i].temperature.toFixed(1)}°C | ${data[i].power.toFixed(0)}W`);
        }
      }
    });

    // Title
    svg.append('text')
      .attr('x', width / 2 + margin.left)
      .attr('y', 30)
      .attr('text-anchor', 'middle')
      .attr('fill', '#00f0ff')
      .attr('font-size', '18px')
      .attr('font-weight', 'bold')
      .attr('filter', 'url(#glow)')
      .text('GPU UTILIZATION MATRIX - 3D VIEW');

  }, [data, rotation, zoom]);

  // Radar Chart
  useEffect(() => {
    if (!radarRef.current) return;

    const svg = d3.select(radarRef.current);
    svg.selectAll('*').remove();

    const width = 300;
    const height = 300;
    const radius = Math.min(width, height) / 2 - 40;
    const g = svg.append('g').attr('transform', `translate(${width / 2},${height / 2})`);

    const metrics = [
      { label: 'GPU', value: currentMetrics.utilization, angle: 0 },
      { label: 'TEMP', value: (currentMetrics.temperature / 85) * 100, angle: Math.PI * 2 / 5 },
      { label: 'PWR', value: (currentMetrics.power / 450) * 100, angle: Math.PI * 4 / 5 },
      { label: 'MEM', value: currentMetrics.memory, angle: Math.PI * 6 / 5 },
      { label: 'CLK', value: (currentMetrics.clockSpeed / 2400) * 100, angle: Math.PI * 8 / 5 }
    ];

    // Concentric circles
    [20, 40, 60, 80, 100].forEach(val => {
      g.append('circle')
        .attr('r', (val / 100) * radius)
        .attr('fill', 'none')
        .attr('stroke', '#00f0ff')
        .attr('stroke-width', 0.5)
        .attr('opacity', 0.3);
    });

    // Axes
    metrics.forEach(m => {
      g.append('line')
        .attr('x1', 0)
        .attr('y1', 0)
        .attr('x2', Math.cos(m.angle - Math.PI / 2) * radius)
        .attr('y2', Math.sin(m.angle - Math.PI / 2) * radius)
        .attr('stroke', '#00f0ff')
        .attr('stroke-width', 1)
        .attr('opacity', 0.4);

      // Labels
      g.append('text')
        .attr('x', Math.cos(m.angle - Math.PI / 2) * (radius + 20))
        .attr('y', Math.sin(m.angle - Math.PI / 2) * (radius + 20))
        .attr('text-anchor', 'middle')
        .attr('fill', '#00f0ff')
        .attr('font-size', '12px')
        .text(m.label);
    });

    // Data polygon
    const points = metrics.map(m => {
      const r = (m.value / 100) * radius;
      return [
        Math.cos(m.angle - Math.PI / 2) * r,
        Math.sin(m.angle - Math.PI / 2) * r
      ];
    });

    g.append('polygon')
      .attr('points', points.map(p => p.join(',')).join(' '))
      .attr('fill', '#00f0ff')
      .attr('fill-opacity', 0.3)
      .attr('stroke', '#00f0ff')
      .attr('stroke-width', 2);

    // Data points
    points.forEach(p => {
      g.append('circle')
        .attr('cx', p[0])
        .attr('cy', p[1])
        .attr('r', 4)
        .attr('fill', '#00f0ff');
    });

  }, [currentMetrics]);

  // Enhanced Waveform with values
  useEffect(() => {
    if (!waveformRef.current || data.length === 0) return;

    const svg = d3.select(waveformRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 30, right: 80, bottom: 30, left: 50 };
    const width = waveformRef.current.clientWidth - margin.left - margin.right;
    const height = 150 - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear().domain([0, data.length - 1]).range([0, width]);
    const y = d3.scaleLinear().domain([0, 100]).range([height, 0]);

    // Grid
    const gridLines = [0, 25, 50, 75, 100];
    gridLines.forEach(val => {
      g.append('line')
        .attr('x1', 0).attr('x2', width)
        .attr('y1', y(val)).attr('y2', y(val))
        .attr('stroke', '#00f0ff')
        .attr('stroke-width', 0.5)
        .attr('opacity', 0.1);
    });

    // Waveforms with glow
    const waveforms = [
      { data: data.map(d => d.utilization), color: '#00f0ff', label: 'GPU', opacity: 0.9 },
      { data: data.map(d => d.memory), color: '#00ff88', label: 'MEM', opacity: 0.8 },
      { data: data.map(d => (d.temperature / 85) * 100), color: '#ff0088', label: 'TEMP', opacity: 0.7 }
    ];

    waveforms.forEach((wave, idx) => {
      // Area fill
      const area = d3.area<number>()
        .x((d, i) => x(i))
        .y0(height)
        .y1(d => y(d))
        .curve(d3.curveBasis);

      g.append('path')
        .datum(wave.data)
        .attr('fill', wave.color)
        .attr('opacity', 0.1)
        .attr('d', area);

      // Line
      const line = d3.line<number>()
        .x((d, i) => x(i))
        .y(d => y(d))
        .curve(d3.curveBasis);

      g.append('path')
        .datum(wave.data)
        .attr('fill', 'none')
        .attr('stroke', wave.color)
        .attr('stroke-width', 2.5)
        .attr('opacity', wave.opacity)
        .attr('d', line)
        .attr('filter', 'url(#glow)');

      // Current value indicator
      const lastValue = wave.data[wave.data.length - 1];
      const lastX = x(wave.data.length - 1);
      const lastY = y(lastValue);

      g.append('circle')
        .attr('cx', lastX)
        .attr('cy', lastY)
        .attr('r', 4)
        .attr('fill', wave.color)
        .attr('stroke', '#fff')
        .attr('stroke-width', 2)
        .attr('filter', 'url(#glow)');

      // Value label on right
      g.append('text')
        .attr('x', width + 10)
        .attr('y', lastY + 4)
        .attr('fill', wave.color)
        .attr('font-size', '12px')
        .attr('font-weight', 'bold')
        .attr('filter', 'url(#glow)')
        .text(`${lastValue.toFixed(1)}%`);

      // Legend label
      g.append('text')
        .attr('x', width + 10)
        .attr('y', lastY - 8)
        .attr('fill', wave.color)
        .attr('font-size', '10px')
        .attr('opacity', 0.7)
        .text(wave.label);

      // Min/Max markers
      const maxVal = Math.max(...wave.data);
      const minVal = Math.min(...wave.data);
      const maxIdx = wave.data.indexOf(maxVal);
      const minIdx = wave.data.indexOf(minVal);

      // Max marker
      g.append('circle')
        .attr('cx', x(maxIdx))
        .attr('cy', y(maxVal))
        .attr('r', 3)
        .attr('fill', wave.color)
        .attr('opacity', 0.5);

      g.append('text')
        .attr('x', x(maxIdx))
        .attr('y', y(maxVal) - 8)
        .attr('text-anchor', 'middle')
        .attr('fill', wave.color)
        .attr('font-size', '9px')
        .text(`↑${maxVal.toFixed(0)}`);

      // Min marker
      g.append('circle')
        .attr('cx', x(minIdx))
        .attr('cy', y(minVal))
        .attr('r', 3)
        .attr('fill', wave.color)
        .attr('opacity', 0.5);

      g.append('text')
        .attr('x', x(minIdx))
        .attr('y', y(minVal) + 15)
        .attr('text-anchor', 'middle')
        .attr('fill', wave.color)
        .attr('font-size', '9px')
        .text(`↓${minVal.toFixed(0)}`);
    });

    // Y-axis
    g.append('g')
      .call(d3.axisLeft(y).ticks(5).tickFormat(d => `${d}%`))
      .attr('color', '#00f0ff')
      .attr('opacity', 0.5)
      .style('font-size', '10px');

  }, [data]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 p-4 lg:p-6 relative overflow-hidden">
      {/* AI Neural Network Background */}
      <div className="absolute inset-0 opacity-20">
        {Array.from({ length: 50 }).map((_, i) => {
          const x = Math.random() * 100;
          const y = Math.random() * 100;
          const size = 1 + Math.random() * 2;
          return (
            <div key={`node-${i}`}>
              {/* Neural Nodes */}
              <div
                className="absolute rounded-full"
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  width: `${size}px`,
                  height: `${size}px`,
                  background: `radial-gradient(circle, rgba(0, 240, 255, 0.6) 0%, transparent 70%)`,
                  boxShadow: `0 0 ${8 + size * 3}px rgba(0, 240, 255, 0.3)`
                }}
              />
              {/* Neural connections */}
              {i < 40 && (
                <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ left: 0, top: 0 }}>
                  <line
                    x1={`${x}%`}
                    y1={`${y}%`}
                    x2={`${Math.random() * 100}%`}
                    y2={`${Math.random() * 100}%`}
                    stroke="rgba(0, 240, 255, 0.15)"
                    strokeWidth="0.5"
                  />
                </svg>
              )}
            </div>
          );
        })}
      </div>

      {/* LED Matrix Effect */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 20% 30%, rgba(0, 240, 255, 0.08) 0%, transparent 50%),
                           radial-gradient(circle at 80% 70%, rgba(0, 100, 255, 0.08) 0%, transparent 50%),
                           radial-gradient(circle at 50% 50%, rgba(0, 200, 255, 0.05) 0%, transparent 70%)`
        }} />
      </div>



      {/* Holographic Grid Overlay */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: `linear-gradient(rgba(0, 240, 255, 0.02) 1px, transparent 1px),
                         linear-gradient(90deg, rgba(0, 240, 255, 0.02) 1px, transparent 1px)`,
        backgroundSize: '100px 100px'
      }} />

      {/* Corner LED Indicators */}
      <div className="absolute top-4 left-4 w-2 h-2 rounded-full bg-cyan-400" style={{ boxShadow: '0 0 10px rgba(0, 240, 255, 0.6)' }} />
      <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-cyan-400" style={{ boxShadow: '0 0 10px rgba(0, 240, 255, 0.6)' }} />
      <div className="absolute bottom-4 left-4 w-2 h-2 rounded-full bg-cyan-400" style={{ boxShadow: '0 0 10px rgba(0, 240, 255, 0.6)' }} />
      <div className="absolute bottom-4 right-4 w-2 h-2 rounded-full bg-cyan-400" style={{ boxShadow: '0 0 10px rgba(0, 240, 255, 0.6)' }} />

      <div className="relative z-10">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-cyan-500/20 border-2 border-cyan-500 flex items-center justify-center animate-pulse">
              <Cpu className="w-8 h-8 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-cyan-400 tracking-wider" style={{ textShadow: '0 0 20px #00f0ff' }}>
                J.A.R.V.I.S.
              </h1>
              <p className="text-cyan-500 text-sm tracking-widest">GPU MONITORING SYSTEM</p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
            <span className="text-cyan-400 text-sm">SYSTEM ONLINE - ALL SYSTEMS OPERATIONAL</span>
          </div>
        </div>

        {/* Holographic Metric Cards - Box Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
          {[
            { icon: Activity, label: 'GPU', value: currentMetrics.utilization.toFixed(1), unit: '%', color: '#00f0ff' },
            { icon: Thermometer, label: 'TEMP', value: currentMetrics.temperature.toFixed(1), unit: '°C', color: '#f97316' },
            { icon: Zap, label: 'POWER', value: currentMetrics.power.toFixed(0), unit: 'W', color: '#eab308' },
            { icon: HardDrive, label: 'MEM', value: currentMetrics.memory.toFixed(1), unit: '%', color: '#a855f7' },
            { icon: Clock, label: 'CLOCK', value: currentMetrics.clockSpeed.toFixed(0), unit: 'MHz', color: '#10b981' }
          ].map((metric, i) => {
            const Icon = metric.icon;
            return (
              <div key={i} className="relative group aspect-square">
                <div className="absolute inset-0 rounded-xl blur-xl transition-all" style={{ background: `${metric.color}20` }} />
                <div className="relative h-full bg-black/90 border-2 rounded-xl p-3 backdrop-blur-xl flex flex-col items-center justify-center" style={{ borderColor: `${metric.color}80` }}>
                  <Icon className="w-8 h-8 mb-2" style={{ color: metric.color, filter: `drop-shadow(0 0 8px ${metric.color})` }} />
                  <div className="text-xs tracking-wider mb-2" style={{ color: metric.color }}>{metric.label}</div>
                  <div className="text-2xl font-bold mb-1" style={{ color: metric.color, textShadow: `0 0 10px ${metric.color}` }}>
                    {metric.value}
                  </div>
                  <div className="text-xs opacity-70" style={{ color: metric.color }}>{metric.unit}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {/* Main Curved Chart */}
          <div className="lg:col-span-2 relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-2xl blur-2xl" />
            <div className="relative bg-black/90 border-2 border-cyan-500/50 rounded-2xl p-6 backdrop-blur-xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  {/* Rotation Controls */}
                  <div className="flex flex-col gap-1">
                    <button onClick={rotateUp} className="px-2 py-1 bg-cyan-500/20 border border-cyan-500/30 rounded text-cyan-400 text-xs hover:bg-cyan-500/40 transition-all">▲</button>
                    <div className="flex gap-1">
                      <button onClick={rotateLeft} className="px-2 py-1 bg-cyan-500/20 border border-cyan-500/30 rounded text-cyan-400 text-xs hover:bg-cyan-500/40 transition-all">◄</button>
                      <button onClick={rotateDown} className="px-2 py-1 bg-cyan-500/20 border border-cyan-500/30 rounded text-cyan-400 text-xs hover:bg-cyan-500/40 transition-all">▼</button>
                      <button onClick={rotateRight} className="px-2 py-1 bg-cyan-500/20 border border-cyan-500/30 rounded text-cyan-400 text-xs hover:bg-cyan-500/40 transition-all">►</button>
                    </div>
                  </div>
                  
                  {/* Zoom Controls */}
                  <div className="flex items-center gap-2 px-3 py-2 bg-slate-800/50 border border-cyan-500/30 rounded-lg">
                    <button onClick={zoomOut} className="text-cyan-400 hover:text-cyan-300 text-lg font-bold">−</button>
                    <span className="text-cyan-400 text-xs min-w-[40px] text-center">{zoom.toFixed(1)}x</span>
                    <button onClick={zoomIn} className="text-cyan-400 hover:text-cyan-300 text-lg font-bold">+</button>
                  </div>
                  
                  {/* Toggle Values */}
                  <button
                    onClick={() => setShowValues(!showValues)}
                    className={`px-3 py-2 border rounded-lg text-xs transition-all ${
                      showValues 
                        ? 'bg-cyan-500/30 border-cyan-500/50 text-cyan-300' 
                        : 'bg-slate-800/50 border-cyan-500/30 text-cyan-400'
                    }`}
                  >
                    {showValues ? '✓ Values' : 'Show Values'}
                  </button>
                </div>
                
                <button
                  onClick={resetView}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 rounded-lg text-cyan-400 text-xs hover:from-cyan-500/30 hover:to-blue-500/30 transition-all"
                >
                  🔄 Reset View
                </button>
              </div>
              <svg 
                ref={mainChartRef} 
                width="100%" 
                height="600"
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const y = e.clientY - rect.top;
                  // Simple hover detection based on proximity
                  const closest = data.findIndex((_, i) => i % 3 === 0);
                  setHoveredPoint(closest >= 0 ? closest : null);
                }}
                onMouseLeave={() => setHoveredPoint(null)}
                style={{ cursor: 'pointer' }}
              />
            </div>
          </div>

          {/* Radar Chart */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-2xl blur-2xl" />
            <div className="relative bg-black/90 border-2 border-cyan-500/50 rounded-2xl p-6 backdrop-blur-xl flex flex-col items-center justify-center">
              <h3 className="text-cyan-400 text-sm tracking-wider mb-4" style={{ textShadow: '0 0 10px #00f0ff' }}>
                SYSTEM DIAGNOSTICS
              </h3>
              <svg ref={radarRef} width="300" height="300" />
            </div>
          </div>
        </div>

        {/* Waveform */}
        <div className="mt-6 relative group">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-2xl blur-2xl" />
          <div className="relative bg-black/90 border-2 border-cyan-500/50 rounded-2xl p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-cyan-400 text-sm tracking-wider mb-1" style={{ textShadow: '0 0 10px #00f0ff' }}>
                  SIGNAL ANALYSIS
                </h3>
                <div className="flex gap-4 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-0.5 bg-cyan-400" style={{ boxShadow: '0 0 5px #00f0ff' }} />
                    <span className="text-cyan-400">GPU: {currentMetrics.utilization.toFixed(1)}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-0.5 bg-green-400" style={{ boxShadow: '0 0 5px #00ff88' }} />
                    <span className="text-green-400">MEM: {currentMetrics.memory.toFixed(1)}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-0.5 bg-pink-400" style={{ boxShadow: '0 0 5px #ff0088' }} />
                    <span className="text-pink-400">TEMP: {((currentMetrics.temperature / 85) * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-400 mb-1">Data Points</div>
                <div className="text-cyan-400 font-bold">{data.length}</div>
              </div>
            </div>
            <svg ref={waveformRef} width="100%" height="250" />
          </div>
        </div>

        {/* Additional Visualization Cards - Box Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
          {/* Power Gauge */}
          <div className="relative group aspect-square">
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-orange-500/10 rounded-xl blur-xl" />
            <div className="relative h-full bg-black/90 border-2 border-yellow-500/50 rounded-xl p-4 backdrop-blur-xl flex flex-col">
              <h3 className="text-yellow-400 text-xs tracking-wider mb-2" style={{ textShadow: '0 0 10px #eab308' }}>POWER</h3>
              <div className="flex-1 flex items-center justify-center">
                <div className="relative w-28 h-28">
                  <svg viewBox="0 0 100 100" className="transform -rotate-90">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="#1e293b" strokeWidth="10" />
                    <circle 
                      cx="50" cy="50" r="40" 
                      fill="none" 
                      stroke="#eab308" 
                      strokeWidth="10"
                      strokeDasharray={`${(currentMetrics.power / 450) * 251.2} 251.2`}
                      style={{ filter: 'drop-shadow(0 0 10px #eab308)' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-2xl font-bold text-yellow-400">{currentMetrics.power.toFixed(0)}</div>
                    <div className="text-xs text-yellow-500">W</div>
                  </div>
                </div>
              </div>
              <div className="text-center text-xs text-slate-400">/ 450W</div>
            </div>
          </div>

          {/* Memory Progress */}
          <div className="relative group aspect-square">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-xl blur-xl" />
            <div className="relative h-full bg-black/90 border-2 border-purple-500/50 rounded-xl p-4 backdrop-blur-xl flex flex-col">
              <h3 className="text-purple-400 text-xs tracking-wider mb-2" style={{ textShadow: '0 0 10px #a855f7' }}>MEMORY</h3>
              <div className="flex-1 flex flex-col justify-center">
                <div className="text-center mb-3">
                  <div className="text-3xl font-bold text-purple-400 mb-2">{currentMetrics.memory.toFixed(1)}%</div>
                  <div className="h-3 bg-slate-900 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
                      style={{ width: `${currentMetrics.memory}%`, boxShadow: '0 0 10px #a855f7' }}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-900/50 rounded p-2 text-center">
                    <div className="text-slate-400 text-xs">Min</div>
                    <div className="text-purple-400 font-bold">{Math.min(...data.map(d => d.memory)).toFixed(1)}</div>
                  </div>
                  <div className="bg-slate-900/50 rounded p-2 text-center">
                    <div className="text-slate-400 text-xs">Max</div>
                    <div className="text-purple-400 font-bold">{Math.max(...data.map(d => d.memory)).toFixed(1)}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Clock Speed */}
          <div className="relative group aspect-square">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-xl blur-xl" />
            <div className="relative h-full bg-black/90 border-2 border-blue-500/50 rounded-xl p-4 backdrop-blur-xl flex flex-col">
              <h3 className="text-blue-400 text-xs tracking-wider mb-2" style={{ textShadow: '0 0 10px #3b82f6' }}>CLOCK</h3>
              <div className="flex-1 flex flex-col items-center justify-center">
                <div className="text-3xl font-bold text-blue-400 mb-1" style={{ textShadow: '0 0 15px #3b82f6' }}>
                  {currentMetrics.clockSpeed.toFixed(0)}
                </div>
                <div className="text-xs text-blue-500 mb-3">MHz</div>
                <div className="flex items-end justify-center gap-1 h-10 w-full px-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div 
                      key={i}
                      className={`flex-1 rounded-t transition-all ${
                        (currentMetrics.clockSpeed / 2400) * 8 > i ? 'bg-blue-400' : 'bg-slate-700'
                      }`}
                      style={{ 
                        height: `${(i + 1) * 12}%`,
                        boxShadow: (currentMetrics.clockSpeed / 2400) * 8 > i ? '0 0 5px #3b82f6' : 'none' 
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Temperature */}
          <div className="relative group aspect-square">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-red-500/10 rounded-xl blur-xl" />
            <div className="relative h-full bg-black/90 border-2 border-orange-500/50 rounded-xl p-4 backdrop-blur-xl flex flex-col">
              <h3 className="text-orange-400 text-xs tracking-wider mb-2" style={{ textShadow: '0 0 10px #f97316' }}>TEMP</h3>
              <div className="flex-1 flex items-center justify-center">
                <div className="flex items-end gap-3">
                  <div className="w-8 h-32 bg-slate-900 rounded-full overflow-hidden relative border-2 border-slate-700">
                    <div 
                      className="absolute bottom-0 w-full bg-gradient-to-t from-red-500 via-orange-500 to-yellow-500 transition-all duration-500"
                      style={{ 
                        height: `${(currentMetrics.temperature / 85) * 100}%`,
                        boxShadow: '0 0 15px rgba(249, 115, 22, 0.8)'
                      }}
                    />
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-400 mb-1">{currentMetrics.temperature.toFixed(1)}</div>
                    <div className="text-xs text-orange-500 mb-2">°C</div>
                    <div className="text-xs text-slate-400">/ 85°C</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Status Footer */}
        <div className="mt-6 flex items-center justify-center gap-8 text-xs text-cyan-500">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
            <span>NEURAL LINK: ACTIVE</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span>QUANTUM CORE: STABLE</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
            <span>HOLOGRAPHIC DISPLAY: ONLINE</span>
          </div>
        </div>
      </div>


    </div>
  );
}
