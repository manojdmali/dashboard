import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Cpu, Activity, Zap, Thermometer } from 'lucide-react';
import { InfluxDB } from '@influxdata/influxdb-client';

interface GPUData {
  timestamp: number;
  utilization: number;
  temperature: number;
  power: number;
  memory: number;
}

export function D3GPUMonitor() {
  const svgRef = useRef<SVGSVGElement>(null);
  const circleChartRef = useRef<SVGSVGElement>(null);
  const barChart3DRef = useRef<SVGSVGElement>(null);
  const [data, setData] = useState<GPUData[]>([]);
  const [currentMetrics, setCurrentMetrics] = useState({
    utilization: 0,
    temperature: 0,
    power: 0,
    memory: 0
  });

  // Fetch data from InfluxDB
  const fetchInfluxData = async () => {
    try {
      const client = new InfluxDB({ url: 'http://174.141.238.57:8086', token: '' });
      const queryApi = client.getQueryApi('telegraf');
      
      const query = `
        from(bucket: "telegraf")
          |> range(start: -1m)
          |> filter(fn: (r) => r["_measurement"] == "nvidia_smi")
          |> filter(fn: (r) => r["host"] == "ESDS-70-H100-Node-1")
          |> filter(fn: (r) => r["index"] == "0")
          |> filter(fn: (r) => r["_field"] == "utilization_gpu" or r["_field"] == "temperature_gpu" or r["_field"] == "power_draw" or r["_field"] == "memory_used_percent")
          |> aggregateWindow(every: 1s, fn: mean, createEmpty: false)
          |> yield(name: "mean")
      `;

      const dataPoints: { [key: number]: Partial<GPUData> } = {};
      
      await queryApi.queryRows(query, {
        next: (row, tableMeta) => {
          const o = tableMeta.toObject(row);
          const timestamp = new Date(o._time).getTime();
          
          if (!dataPoints[timestamp]) {
            dataPoints[timestamp] = { timestamp };
          }
          
          if (o._field === 'utilization_gpu') dataPoints[timestamp].utilization = o._value;
          if (o._field === 'temperature_gpu') dataPoints[timestamp].temperature = o._value;
          if (o._field === 'power_draw') dataPoints[timestamp].power = o._value;
          if (o._field === 'memory_used_percent') dataPoints[timestamp].memory = o._value;
        },
        error: (error) => console.error('InfluxDB query error:', error),
        complete: () => {
          const sortedData = Object.values(dataPoints)
            .filter(d => d.utilization !== undefined)
            .sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0))
            .slice(-50) as GPUData[];
          
          if (sortedData.length > 0) {
            setData(sortedData);
            const latest = sortedData[sortedData.length - 1];
            setCurrentMetrics({
              utilization: latest.utilization || 0,
              temperature: latest.temperature || 0,
              power: latest.power || 0,
              memory: latest.memory || 0
            });
          }
        }
      });
    } catch (error) {
      console.error('Failed to fetch InfluxDB data:', error);
    }
  };

  // Initial fetch and periodic updates
  useEffect(() => {
    fetchInfluxData();
    const interval = setInterval(fetchInfluxData, 2000);
    return () => clearInterval(interval);
  }, []);

  // 3D Area Chart with GPU Icon
  useEffect(() => {
    if (!svgRef.current || data.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 40, right: 30, bottom: 50, left: 60 };
    const width = svgRef.current.clientWidth - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const x = d3.scaleLinear()
      .domain([0, data.length - 1])
      .range([0, width]);

    const y = d3.scaleLinear()
      .domain([0, 100])
      .range([height, 0]);

    // Gradient for 3D effect
    const gradient = svg.append('defs')
      .append('linearGradient')
      .attr('id', 'areaGradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    gradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#06b6d4')
      .attr('stop-opacity', 0.8);

    gradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#0891b2')
      .attr('stop-opacity', 0.2);

    // Shadow for 3D depth
    const shadow = svg.append('defs')
      .append('filter')
      .attr('id', 'shadow')
      .attr('height', '130%');

    shadow.append('feGaussianBlur')
      .attr('in', 'SourceAlpha')
      .attr('stdDeviation', 3);

    shadow.append('feOffset')
      .attr('dx', 2)
      .attr('dy', 2)
      .attr('result', 'offsetblur');

    const feMerge = shadow.append('feMerge');
    feMerge.append('feMergeNode');
    feMerge.append('feMergeNode')
      .attr('in', 'SourceGraphic');

    // Area generator
    const area = d3.area<GPUData>()
      .x((d, i) => x(i))
      .y0(height)
      .y1(d => y(d.utilization))
      .curve(d3.curveCatmullRom);

    // Line generator
    const line = d3.line<GPUData>()
      .x((d, i) => x(i))
      .y(d => y(d.utilization))
      .curve(d3.curveCatmullRom);

    // Draw 3D-style area
    g.append('path')
      .datum(data)
      .attr('fill', 'url(#areaGradient)')
      .attr('d', area)
      .attr('filter', 'url(#shadow)');

    // Draw line
    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#06b6d4')
      .attr('stroke-width', 3)
      .attr('d', line);

    // Axes
    g.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x).ticks(5))
      .attr('color', '#64748b');

    g.append('g')
      .call(d3.axisLeft(y).ticks(5))
      .attr('color', '#64748b');

    // Grid lines
    g.append('g')
      .attr('class', 'grid')
      .attr('opacity', 0.1)
      .call(d3.axisLeft(y)
        .ticks(5)
        .tickSize(-width)
        .tickFormat(() => ''));

  }, [data]);

  // Circular GPU Gauge with 3D effect
  useEffect(() => {
    if (!circleChartRef.current) return;

    const svg = d3.select(circleChartRef.current);
    svg.selectAll('*').remove();

    const width = 200;
    const height = 200;
    const radius = Math.min(width, height) / 2 - 20;

    const g = svg.append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    // 3D shadow effect
    const defs = svg.append('defs');
    
    const filter = defs.append('filter')
      .attr('id', 'glow');
    
    filter.append('feGaussianBlur')
      .attr('stdDeviation', '4')
      .attr('result', 'coloredBlur');
    
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Background circle
    g.append('circle')
      .attr('r', radius)
      .attr('fill', 'none')
      .attr('stroke', '#1e293b')
      .attr('stroke-width', 15);

    // Progress arc
    const arc = d3.arc()
      .innerRadius(radius - 15)
      .outerRadius(radius)
      .startAngle(0)
      .endAngle((currentMetrics.utilization / 100) * 2 * Math.PI);

    g.append('path')
      .attr('d', arc as any)
      .attr('fill', '#06b6d4')
      .attr('filter', 'url(#glow)');

    // Center text
    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '-0.5em')
      .attr('fill', '#06b6d4')
      .attr('font-size', '32px')
      .attr('font-weight', 'bold')
      .text(`${currentMetrics.utilization.toFixed(0)}%`);

    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '1.5em')
      .attr('fill', '#64748b')
      .attr('font-size', '14px')
      .text('GPU Usage');

  }, [currentMetrics.utilization]);

  // 3D Bar Chart
  useEffect(() => {
    if (!barChart3DRef.current) return;

    const svg = d3.select(barChart3DRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 20, right: 20, bottom: 40, left: 60 };
    const width = barChart3DRef.current.clientWidth - margin.left - margin.right;
    const height = 250 - margin.top - margin.bottom;

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const metrics = [
      { name: 'GPU', value: currentMetrics.utilization, color: '#06b6d4' },
      { name: 'Temp', value: (currentMetrics.temperature / 85) * 100, color: '#f97316' },
      { name: 'Power', value: (currentMetrics.power / 450) * 100, color: '#eab308' },
      { name: 'Memory', value: currentMetrics.memory, color: '#a855f7' }
    ];

    const x = d3.scaleBand()
      .domain(metrics.map(d => d.name))
      .range([0, width])
      .padding(0.3);

    const y = d3.scaleLinear()
      .domain([0, 100])
      .range([height, 0]);

    // 3D effect offset
    const offset = 8;

    metrics.forEach(metric => {
      const barWidth = x.bandwidth();
      const barHeight = height - y(metric.value);
      const xPos = x(metric.name) || 0;

      // Shadow/depth bar
      g.append('rect')
        .attr('x', xPos + offset)
        .attr('y', y(metric.value) + offset)
        .attr('width', barWidth)
        .attr('height', barHeight)
        .attr('fill', '#000')
        .attr('opacity', 0.2);

      // Side panel for 3D effect
      g.append('polygon')
        .attr('points', `
          ${xPos + barWidth},${y(metric.value)}
          ${xPos + barWidth + offset},${y(metric.value) + offset}
          ${xPos + barWidth + offset},${height + offset}
          ${xPos + barWidth},${height}
        `)
        .attr('fill', d3.color(metric.color)?.darker(1).toString() || metric.color)
        .attr('opacity', 0.7);

      // Top panel for 3D effect
      g.append('polygon')
        .attr('points', `
          ${xPos},${y(metric.value)}
          ${xPos + offset},${y(metric.value) + offset}
          ${xPos + barWidth + offset},${y(metric.value) + offset}
          ${xPos + barWidth},${y(metric.value)}
        `)
        .attr('fill', d3.color(metric.color)?.brighter(0.5).toString() || metric.color)
        .attr('opacity', 0.9);

      // Main bar
      g.append('rect')
        .attr('x', xPos)
        .attr('y', y(metric.value))
        .attr('width', barWidth)
        .attr('height', barHeight)
        .attr('fill', metric.color)
        .attr('rx', 4);

      // Value label
      g.append('text')
        .attr('x', xPos + barWidth / 2)
        .attr('y', y(metric.value) - 10)
        .attr('text-anchor', 'middle')
        .attr('fill', metric.color)
        .attr('font-size', '14px')
        .attr('font-weight', 'bold')
        .text(`${metric.value.toFixed(0)}%`);
    });

    // X axis
    g.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x))
      .attr('color', '#64748b');

    // Y axis
    g.append('g')
      .call(d3.axisLeft(y).ticks(5))
      .attr('color', '#64748b');

  }, [currentMetrics]);

  return (
    <div className="p-4 lg:p-6">
      <div className="mb-6">
        <h2 className="text-slate-100 mb-1 text-xl lg:text-2xl font-bold flex items-center gap-3">
          <Cpu className="w-8 h-8 text-cyan-400" />
          D3.js GPU Monitoring - 3D Visualizations
        </h2>
        <p className="text-slate-400">Advanced real-time GPU metrics with interactive 3D charts</p>
      </div>

      {/* Metric Cards - Box Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="aspect-square bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/30 rounded-xl p-4 backdrop-blur-xl shadow-xl flex flex-col items-center justify-center">
          <Activity className="w-8 h-8 text-cyan-400 mb-2" />
          <div className="text-3xl font-bold text-cyan-400">{currentMetrics.utilization.toFixed(1)}%</div>
          <div className="text-slate-400 text-xs mt-1">GPU</div>
        </div>

        <div className="aspect-square bg-gradient-to-br from-orange-500/10 to-red-600/10 border border-orange-500/30 rounded-xl p-4 backdrop-blur-xl shadow-xl flex flex-col items-center justify-center">
          <Thermometer className="w-8 h-8 text-orange-400 mb-2" />
          <div className="text-3xl font-bold text-orange-400">{currentMetrics.temperature.toFixed(1)}°C</div>
          <div className="text-slate-400 text-xs mt-1">TEMP</div>
        </div>

        <div className="aspect-square bg-gradient-to-br from-yellow-500/10 to-orange-600/10 border border-yellow-500/30 rounded-xl p-4 backdrop-blur-xl shadow-xl flex flex-col items-center justify-center">
          <Zap className="w-8 h-8 text-yellow-400 mb-2" />
          <div className="text-3xl font-bold text-yellow-400">{currentMetrics.power.toFixed(0)}W</div>
          <div className="text-slate-400 text-xs mt-1">POWER</div>
        </div>

        <div className="aspect-square bg-gradient-to-br from-purple-500/10 to-pink-600/10 border border-purple-500/30 rounded-xl p-4 backdrop-blur-xl shadow-xl flex flex-col items-center justify-center">
          <Cpu className="w-8 h-8 text-purple-400 mb-2" />
          <div className="text-3xl font-bold text-purple-400">{currentMetrics.memory.toFixed(1)}%</div>
          <div className="text-slate-400 text-xs mt-1">MEMORY</div>
        </div>
      </div>

      {/* Chart Grid - Box Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* 3D Area Chart */}
        <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-xl p-4 shadow-xl">
          <div className="flex items-center gap-2 mb-3">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <h3 className="text-slate-100 text-base font-medium">Real-time GPU Utilization (3D Area)</h3>
          </div>
          <svg ref={svgRef} width="100%" height="300" />
        </div>

        {/* Circular Gauge */}
        <div className="aspect-square bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-xl p-4 shadow-xl flex flex-col items-center justify-center">
          <h3 className="text-slate-100 text-base font-medium mb-3">GPU Load</h3>
          <svg ref={circleChartRef} width="200" height="200" />
        </div>
      </div>

      {/* 3D Bar Chart */}
      <div className="mt-3 bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-xl p-4 shadow-xl">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-5 h-5 text-cyan-400" />
          <h3 className="text-slate-100 text-base font-medium">Multi-Metric 3D Bar Chart</h3>
        </div>
        <svg ref={barChart3DRef} width="100%" height="250" />
      </div>
    </div>
  );
}
