// API service for GPU monitoring data
export interface InfluxDBConfig {
  url: string;
  token: string;
  org: string;
  bucket: string;
}

export interface APIConfig {
  baseUrl: string;
  dataSource: 'mock' | 'prometheus' | 'timescaledb' | 'influxdb';
  prometheusUrl?: string;
  endpoints: {
    metrics: string;
    gpus: string;
    servers: string;
  };
}

export interface MetricResponse {
  timestamp: number;
  data: {
    [key: string]: number;
  };
}

export interface GPUMetrics {
  id: string;
  uuid: string;
  name: string;
  hostname: string;
  instance: string;
  metrics: {
    utilization: number;
    temperature: number;
    memoryUsed: number;
    memoryTotal: number;
    power: number;
    powerLimit: number;
    smClock: number;
    memClock: number;
    fanSpeed: number;
  };
  status: 'healthy' | 'warning' | 'critical' | 'offline';
}

export interface ServerMetrics {
  id: string;
  hostname: string;
  ipAddress: string;
  datacenter: string;
  rack: string;
  gpuCount: number;
  status: 'online' | 'offline' | 'maintenance';
}

export class GPUMonitoringAPI {
  private config: APIConfig;
  private influxConfig?: InfluxDBConfig;

  constructor(config: APIConfig, influxConfig?: InfluxDBConfig) {
    this.config = config;
    this.influxConfig = influxConfig;
  }

  async fetchTimeSeriesData(timeRange: string = '15m', filters?: { gpu?: string; host?: string }): Promise<any[]> {
    switch (this.config.dataSource) {
      case 'prometheus':
        return this.fetchPrometheusData(timeRange);
      case 'timescaledb':
        return this.fetchTimescaleData(timeRange);
      case 'influxdb':
        return this.fetchInfluxDBData(timeRange, filters);
      case 'mock':
      default:
        return this.getMockTimeSeriesData();
    }
  }

  async fetchLatestMetric(field: string, host?: string, gpu?: string): Promise<number> {
    if (!this.influxConfig) return 0;

    const hostFilter = host ? `and r.host == "${host}"` : '';
    const gpuFilter = gpu ? `and r.index == "${gpu}"` : '';
    
    const query = `
from(bucket: "${this.influxConfig.bucket}")
  |> range(start: -5m)
  |> filter(fn: (r) => r._measurement == "nvidia_smi" ${hostFilter} ${gpuFilter} and r._field == "${field}")
  |> last()`;

    try {
      const response = await fetch(`${this.influxConfig.url}/api/v2/query?org=${this.influxConfig.org}`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${this.influxConfig.token}`,
          'Content-Type': 'application/vnd.flux',
          'Accept': 'application/csv'
        },
        body: query
      });
      
      if (!response.ok) return 0;
      
      const csv = await response.text();
      const lines = csv.trim().split('\n').filter(l => l.trim() && !l.startsWith('#'));
      if (lines.length < 2) return 0;
      
      const lastLine = lines[lines.length - 1];
      const values = lastLine.split(',');
      const valueIndex = values.findIndex((_, i) => lines[0].split(',')[i]?.trim() === '_value');
      const value = parseFloat(values[valueIndex]);
      
      return isNaN(value) ? 0 : Number(value.toFixed(2));
    } catch (error) {
      console.error('Failed to fetch latest metric:', error);
      return 0;
    }
  }

  async fetchLatestValues(timeRange: string = '15m', filters?: { gpu?: string; host?: string }): Promise<any> {
    if (this.config.dataSource !== 'influxdb' || !this.influxConfig) {
      const data = await this.fetchTimeSeriesData(timeRange, filters);
      return data[data.length - 1] || {};
    }

    const host = filters?.host || '';
    const gpu = filters?.gpu || '';
    const windowPeriod = this.getWindowPeriod(timeRange);
    
    const fields = [
      'DCGM_FI_DEV_GPU_TEMP',
      'DCGM_FI_DEV_GPU_UTIL',
      'DCGM_FI_DEV_POWER_USAGE',
      'DCGM_FI_DEV_FB_USED'
    ];
    
    const queries = fields.map(field => {
      let filterStr = `r._measurement=="prometheus" and r._field=="${field}"`;
      if (host) filterStr += ` and r.host=="${host}"`;
      if (gpu) filterStr += ` and r.UUID=="${gpu}"`;
      
      return `
        ${field} = from(bucket: "${this.influxConfig.bucket}")
          |> range(start: -${timeRange})
          |> filter(fn:(r)=> ${filterStr})
          |> aggregateWindow(every: ${windowPeriod}, fn: mean, createEmpty: false)
          |> last()
      `;
    });
    
    const query = `
      ${queries.join('\n')}
      
      join(
        tables: {${fields.map(f => `${f}: ${f}`).join(', ')}},
        on: ["_time"]
      )
    `;
    
    try {
      const response = await fetch(`${this.influxConfig.url}/api/v2/query?org=${this.influxConfig.org}`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${this.influxConfig.token}`,
          'Content-Type': 'application/vnd.flux',
          'Accept': 'application/csv'
        },
        body: query
      });
      
      if (!response.ok) throw new Error('InfluxDB query failed');
      const csvData = await response.text();
      const data = this.parseInfluxCSV(csvData);
      return data[0] || {};
    } catch (error) {
      console.error('InfluxDB latest values error:', error);
      const data = await this.fetchTimeSeriesData(timeRange, filters);
      return data[data.length - 1] || {};
    }
  }

  private async fetchPrometheusData(timeRange: string): Promise<any[]> {
    if (!this.config.prometheusUrl) {
      return this.getMockTimeSeriesData();
    }

    try {
      const endTime = Math.floor(Date.now() / 1000);
      const startTime = endTime - this.parseTimeRange(timeRange);
      const step = '60s';
      
      // Use the demo endpoint for now - in production you'd query actual GPU metrics
      const query = 'up';
      const url = `${this.config.prometheusUrl}/api/v1/query_range?query=${encodeURIComponent(query)}&start=${startTime}&end=${endTime}&step=${step}`;
      
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch Prometheus data');
      
      const data = await response.json();
      return this.transformPrometheusData(data);
    } catch (error) {
      console.error('Prometheus fetch error:', error);
      return this.getMockTimeSeriesData();
    }
  }

  private async fetchTimescaleData(timeRange: string): Promise<any[]> {
    if (!this.config.baseUrl) {
      return this.getMockTimeSeriesData();
    }
    
    try {
      const response = await fetch(`${this.config.baseUrl}${this.config.endpoints.metrics}?range=${timeRange}`);
      if (!response.ok) throw new Error('Failed to fetch metrics');
      
      const data = await response.json();
      return data.results || [];
    } catch (error) {
      return this.getMockTimeSeriesData();
    }
  }

  private async fetchInfluxDBData(timeRange: string, filters?: { gpu?: string; host?: string }): Promise<any[]> {
    if (!this.influxConfig) return this.getMockTimeSeriesData();
    
    const host = filters?.host || '';
    const gpu = filters?.gpu || '';
    const windowPeriod = this.getWindowPeriod(timeRange);
    
    // Test query without filters to see if ANY data exists
    const testQuery = `
from(bucket: "${this.influxConfig.bucket}")
  |> range(start: -${timeRange})
  |> filter(fn: (r) => r._measurement == "nvidia_smi")
  |> limit(n: 10)`;
    
    console.log('🔍 Testing InfluxDB connection...');
    
    // Build filter conditions using nvidia_smi measurement
    let filterConditions = [`r._measurement == "nvidia_smi"`];
    if (host) filterConditions.push(`r.host == "${host}"`);
    if (gpu) filterConditions.push(`r.index == "${gpu}"`);
    
    const filterStr = filterConditions.join(' and ');
    const filterStrNoFilters = `r._measurement == "nvidia_smi"`;
    
    // Simple query without join using nvidia_smi fields
    const query = `
from(bucket: "${this.influxConfig.bucket}")
  |> range(start: -${timeRange})
  |> filter(fn: (r) => ${filterStr} and (
      r._field == "temperature_gpu" or
      r._field == "utilization_gpu" or
      r._field == "power_draw" or
      r._field == "memory_used" or
      r._field == "memory_free"
  ))
  |> aggregateWindow(every: ${windowPeriod}, fn: mean, createEmpty: false)
  |> pivot(rowKey:["_time"], columnKey: ["_field"], valueColumn: "_value")
  |> yield(name: "mean")`;
    
    console.log('InfluxDB Full Query:', query);
    
    try {
      // First run test query
      const testResponse = await fetch(`${this.influxConfig.url}/api/v2/query?org=${this.influxConfig.org}`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${this.influxConfig.token}`,
          'Content-Type': 'application/vnd.flux',
          'Accept': 'application/csv'
        },
        body: testQuery
      });
      
      if (testResponse.ok) {
        const testData = await testResponse.text();
        const testLines = testData.split('\n').filter(l => l.trim() && !l.startsWith('#'));
        console.log(`✅ InfluxDB has ${testLines.length - 1} records in last ${timeRange}`);
        if (testLines.length > 1) {
          console.log('📊 Sample data:', testData.substring(0, 500));
        }
      } else {
        console.error('❌ InfluxDB test query failed:', testResponse.status);
      }
      
      // Now run actual query
      const response = await fetch(`${this.influxConfig.url}/api/v2/query?org=${this.influxConfig.org}`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${this.influxConfig.token}`,
          'Content-Type': 'application/vnd.flux',
          'Accept': 'application/csv'
        },
        body: query
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ InfluxDB query failed:', response.status, errorText);
        
        // Try query without filters
        console.log('🔄 Retrying without host/GPU filters...');
        const queryNoFilters = `
from(bucket: "${this.influxConfig.bucket}")
  |> range(start: -${timeRange})
  |> filter(fn: (r) => ${filterStrNoFilters} and (
      r._field == "temperature_gpu" or
      r._field == "utilization_gpu" or
      r._field == "power_draw" or
      r._field == "memory_used"
  ))
  |> aggregateWindow(every: ${windowPeriod}, fn: mean, createEmpty: false)
  |> pivot(rowKey:["_time"], columnKey: ["_field"], valueColumn: "_value")
  |> limit(n: 50)
  |> yield(name: "mean")`;
        
        const retryResponse = await fetch(`${this.influxConfig.url}/api/v2/query?org=${this.influxConfig.org}`, {
          method: 'POST',
          headers: {
            'Authorization': `Token ${this.influxConfig.token}`,
            'Content-Type': 'application/vnd.flux',
            'Accept': 'application/csv'
          },
          body: queryNoFilters
        });
        
        if (retryResponse.ok) {
          const csvData = await retryResponse.text();
          console.log('✅ Query without filters succeeded');
          return this.parseInfluxCSV(csvData);
        }
        
        throw new Error(`InfluxDB query failed: ${response.status}`);
      }
      
      const csvData = await response.text();
      const result = this.parseInfluxCSV(csvData);
      if (result.length > 0) {
        console.log(`✅ Successfully fetched ${result.length} data points from InfluxDB`);
      }
      return result;
    } catch (error) {
      console.error('InfluxDB error:', error);
      return [];
    }
  }

  private getWindowPeriod(timeRange: string): string {
    const seconds = this.parseTimeRange(timeRange);
    if (seconds <= 300) return '10s';      // 5m
    if (seconds <= 900) return '30s';      // 15m
    if (seconds <= 3600) return '1m';      // 1h
    if (seconds <= 21600) return '5m';     // 6h
    return '15m';                           // 24h
  }

  private parseInfluxCSV(csvData: string): any[] {
    console.log('InfluxDB CSV Response (full):', csvData);
    
    const lines = csvData.split('\n').filter(line => line.trim() && !line.startsWith('#'));
    console.log('CSV lines count:', lines.length);
    if (lines.length < 2) {
      console.warn('No data in InfluxDB response');
      console.warn('Raw CSV:', csvData);
      return [];
    }
    
    const headers = lines[0].split(',').map(h => h.trim());
    console.log('CSV Headers:', headers);
    
    const data: any[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      const row: any = {};
      
      headers.forEach((header, index) => {
        const value = values[index]?.trim();
        
        if (header === '_time') {
          const timestamp = new Date(value).getTime();
          row.timestamp = timestamp / 1000;
          row.time = new Date(timestamp).toLocaleTimeString();
        } else if (header === '_value' || header.startsWith('DCGM_') || header.includes('_value') || header.includes('_gpu') || header.includes('memory_') || header.includes('power_')) {
          const numValue = parseFloat(value);
          if (!isNaN(numValue)) {
            row[header] = Number(numValue.toFixed(2));
          }
        } else if (header === '_field') {
          row._field = value;
        }
      });
      
      if (row.timestamp) data.push(row);
    }
    
    // Transform data if needed - handle pivot format
    const transformedData = this.transformInfluxData(data);
    console.log('Parsed InfluxDB data points:', transformedData.length);
    console.log('Sample data:', transformedData.slice(0, 2));
    
    return transformedData;
  }

  private transformInfluxData(data: any[]): any[] {
    // Group by timestamp and pivot fields
    const grouped = new Map<number, any>();
    
    data.forEach(row => {
      const ts = row.timestamp;
      if (!grouped.has(ts)) {
        grouped.set(ts, {
          timestamp: ts,
          time: row.time
        });
      }
      
      const entry = grouped.get(ts)!;
      
      // Handle different CSV formats
      if (row._field && row._value !== undefined) {
        entry[row._field] = row._value;
      } else {
        Object.keys(row).forEach(key => {
          if (key.startsWith('DCGM_') || key.includes('_gpu') || key.includes('memory_') || key.includes('power_') || key.includes('temperature_') || key.includes('utilization_')) {
            entry[key] = row[key];
          }
        });
      }
    });
    
    return Array.from(grouped.values()).sort((a, b) => a.timestamp - b.timestamp);
  }

  private async fetchGPUDevicesFromInflux(): Promise<GPUMetrics[]> {
    if (!this.influxConfig) return [];

    const query = `
import "influxdata/influxdb/schema"

from(bucket: "${this.influxConfig.bucket}")
  |> range(start: -5m)
  |> filter(fn: (r) => r._measurement == "nvidia_smi")
  |> filter(fn: (r) => r._field == "utilization_gpu" or r._field == "temperature_gpu" or r._field == "power_draw" or r._field == "memory_used" or r._field == "memory_total")
  |> last()
  |> pivot(rowKey:["host", "index"], columnKey: ["_field"], valueColumn: "_value")`;

    try {
      const response = await fetch(`${this.influxConfig.url}/api/v2/query?org=${this.influxConfig.org}`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${this.influxConfig.token}`,
          'Content-Type': 'application/vnd.flux',
          'Accept': 'application/csv'
        },
        body: query
      });

      if (!response.ok) {
        console.error('Failed to fetch GPU devices from InfluxDB');
        return [];
      }

      const csv = await response.text();
      const lines = csv.trim().split('\n').filter(l => l.trim() && !l.startsWith('#'));
      
      if (lines.length < 2) return [];

      const headers = lines[0].split(',').map(h => h.trim());
      const gpus: GPUMetrics[] = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        const row: any = {};
        
        headers.forEach((header, index) => {
          row[header] = values[index]?.trim();
        });

        const host = row.host || 'unknown';
        const index = row.index || '0';
        const util = parseFloat(row.utilization_gpu) || 0;
        const temp = parseFloat(row.temperature_gpu) || 0;
        const power = parseFloat(row.power_draw) || 0;
        const memUsed = parseFloat(row.memory_used) || 0;
        const memTotal = parseFloat(row.memory_total) || 80000;

        gpus.push({
          id: `gpu-${host}-${index}`,
          uuid: `GPU-${host}-${index}`,
          name: `GPU ${index}`,
          hostname: host,
          instance: `${host}:${index}`,
          status: temp > 80 ? 'warning' : util > 90 ? 'warning' : 'healthy',
          metrics: {
            utilization: util,
            temperature: temp,
            memoryUsed: memUsed,
            memoryTotal: memTotal,
            power: power,
            powerLimit: 700,
            smClock: 0,
            memClock: 0,
            fanSpeed: 0
          }
        });
      }

      return gpus;
    } catch (error) {
      console.error('Error fetching GPU devices from InfluxDB:', error);
      return [];
    }
  }

  private parseTimeRange(timeRange: string): number {
    const match = timeRange.match(/(\d+)([smhd])/);
    if (!match) return 900; // default 15m
    
    const value = parseInt(match[1]);
    const unit = match[2];
    
    switch (unit) {
      case 's': return value;
      case 'm': return value * 60;
      case 'h': return value * 3600;
      case 'd': return value * 86400;
      default: return 900;
    }
  }

  private transformPrometheusData(prometheusResponse: any): any[] {
    if (!prometheusResponse.data?.result) {
      return this.getMockTimeSeriesData();
    }

    const results = prometheusResponse.data.result;
    const timeSeriesData: any[] = [];
    
    // Transform Prometheus matrix data to our expected format
    if (results.length > 0 && results[0].values) {
      const values = results[0].values;
      
      values.forEach((point: [number, string], index: number) => {
        const timestamp = point[0];
        const value = parseFloat(point[1]);
        
        // Generate mock GPU metrics based on the 'up' metric pattern
        // In production, you'd query actual DCGM metrics
        const mockUtil = 60 + Math.sin(index * 0.1) * 20 + Math.random() * 10;
        const mockTemp = 65 + Math.sin(index * 0.05) * 10 + Math.random() * 5;
        const mockPower = 300 + Math.sin(index * 0.08) * 80 + Math.random() * 20;
        
        const mockSmClock = 1410 + Math.sin(index * 0.03) * 200 + Math.random() * 100;
        const mockMemClock = 1215 + Math.sin(index * 0.04) * 100 + Math.random() * 50;
        
        timeSeriesData.push({
          timestamp,
          time: new Date(timestamp * 1000).toLocaleTimeString(),
          DCGM_FI_DEV_GPU_UTIL: Number(mockUtil.toFixed(2)),
          DCGM_FI_DEV_GPU_TEMP: Number(mockTemp.toFixed(2)),
          DCGM_FI_DEV_POWER_USAGE: Number(mockPower.toFixed(2)),
          DCGM_FI_DEV_FB_USED: Number((mockUtil * 400).toFixed(2)),
          DCGM_FI_DEV_FB_FREE: Number((40960 - mockUtil * 400).toFixed(2)),
          DCGM_FI_DEV_SM_CLOCK: Number(mockSmClock.toFixed(2)),
          DCGM_FI_DEV_MEM_CLOCK: Number(mockMemClock.toFixed(2)),
          prometheus_up: value // Keep original metric for reference
        });
      });
    }
    
    return timeSeriesData.length > 0 ? timeSeriesData : this.getMockTimeSeriesData();
  }

  async fetchGPUDevices(): Promise<GPUMetrics[]> {
    if (this.config.dataSource === 'influxdb' && this.influxConfig) {
      return this.fetchGPUDevicesFromInflux();
    }
    
    if (!this.config.baseUrl) {
      return this.getMockGPUData();
    }
    
    try {
      const response = await fetch(`${this.config.baseUrl}${this.config.endpoints.gpus}`);
      if (!response.ok) throw new Error('Failed to fetch GPUs');
      
      const data = await response.json();
      return data.gpus || [];
    } catch (error) {
      return this.getMockGPUData();
    }
  }

  async fetchServers(): Promise<ServerMetrics[]> {
    if (this.config.dataSource === 'influxdb') {
      return [];
    }
    
    if (!this.config.baseUrl) {
      return this.getMockServerData();
    }
    
    try {
      const response = await fetch(`${this.config.baseUrl}${this.config.endpoints.servers}`);
      if (!response.ok) throw new Error('Failed to fetch servers');
      
      const data = await response.json();
      return data.servers || [];
    } catch (error) {
      return this.getMockServerData();
    }
  }

  private getMockTimeSeriesData() {
    const data = [];
    const now = Date.now();
    let baseUtil = 75;
    let baseTemp = 70;
    let basePower = 350;
    
    for (let i = 20; i >= 0; i--) {
      const timestamp = now - i * 30000;
      const time = new Date(timestamp);
      
      // Create realistic time series patterns
      baseUtil += (Math.random() - 0.5) * 10;
      baseUtil = Math.max(20, Math.min(95, baseUtil));
      
      baseTemp += (Math.random() - 0.5) * 3;
      baseTemp = Math.max(60, Math.min(85, baseTemp));
      
      basePower += (Math.random() - 0.5) * 30;
      basePower = Math.max(200, Math.min(450, basePower));
      
      const memUsed = (baseUtil / 100) * 35000 + Math.random() * 5000;
      
      data.push({
        timestamp: timestamp / 1000,
        time: time.toLocaleTimeString(),
        DCGM_FI_DEV_GPU_UTIL: Number(baseUtil.toFixed(2)),
        DCGM_FI_DEV_FB_FREE: Number((40960 - memUsed).toFixed(2)),
        DCGM_FI_DEV_FB_USED: Number(memUsed.toFixed(2)),
        DCGM_FI_DEV_GPU_TEMP: Number(baseTemp.toFixed(2)),
        DCGM_FI_DEV_POWER_USAGE: Number(basePower.toFixed(2)),
        DCGM_FI_DEV_SM_CLOCK: Number((1410 + Math.random() * 200).toFixed(2)),
        DCGM_FI_DEV_MEM_CLOCK: Number((1215 + Math.random() * 100).toFixed(2)),
        DCGM_FI_DEV_PCIE_TX_THROUGHPUT: Number((baseUtil * 50 + Math.random() * 1000).toFixed(2)),
        DCGM_FI_DEV_PCIE_RX_THROUGHPUT: Number((baseUtil * 45 + Math.random() * 1000).toFixed(2)),
        DCGM_FI_DEV_ECC_DBE_VOL_TOTAL: Math.floor(Math.random() * 3),
        DCGM_FI_DEV_XID_ERRORS: Math.floor(Math.random() * 2),
      });
    }
    
    return data;
  }

  private getMockGPUData(): GPUMetrics[] {
    return [
      {
        id: 'gpu-0',
        uuid: 'GPU-a1b2c3d4-0000-0000-0000-000000000000',
        name: 'NVIDIA A100-SXM4-40GB',
        hostname: 'gpu-node-01',
        instance: '10.0.1.101:9400',
        status: 'healthy',
        metrics: {
          utilization: 78,
          temperature: 72,
          memoryUsed: 27000,
          memoryTotal: 40960,
          power: 320,
          powerLimit: 400,
          smClock: 1410,
          memClock: 1215,
          fanSpeed: 65
        }
      },
      {
        id: 'gpu-1',
        uuid: 'GPU-a1b2c3d4-0000-0000-0000-000000000001',
        name: 'NVIDIA A100-SXM4-40GB',
        hostname: 'gpu-node-01',
        instance: '10.0.1.101:9400',
        status: 'warning',
        metrics: {
          utilization: 92,
          temperature: 78,
          memoryUsed: 34800,
          memoryTotal: 40960,
          power: 380,
          powerLimit: 400,
          smClock: 1410,
          memClock: 1215,
          fanSpeed: 82
        }
      }
    ];
  }

  private getMockServerData(): ServerMetrics[] {
    return [
      {
        id: 'srv-1',
        hostname: 'gpu-node-01',
        ipAddress: '10.0.1.101',
        datacenter: 'DC-EAST-1',
        rack: 'RACK-A1',
        gpuCount: 8,
        status: 'online'
      },
      {
        id: 'srv-2',
        hostname: 'gpu-node-02',
        ipAddress: '10.0.1.102',
        datacenter: 'DC-EAST-1',
        rack: 'RACK-A1',
        gpuCount: 8,
        status: 'online'
      }
    ];
  }
}

// Default API configuration
export const defaultAPIConfig: APIConfig = {
  baseUrl: import.meta.env.VITE_API_URL || '',
  dataSource: (import.meta.env.VITE_DATA_SOURCE as 'mock' | 'prometheus' | 'timescaledb' | 'influxdb') || 'mock',
  prometheusUrl: import.meta.env.VITE_PROMETHEUS_URL || 'https://demo.promlabs.com',
  endpoints: {
    metrics: '/metrics/timeseries',
    gpus: '/gpus',
    servers: '/servers'
  }
};

export const defaultInfluxDBConfig: InfluxDBConfig = {
  url: import.meta.env.VITE_INFLUXDB_URL || 'http://localhost:8086',
  token: import.meta.env.VITE_INFLUXDB_TOKEN || '',
  org: import.meta.env.VITE_INFLUXDB_ORG || '',
  bucket: import.meta.env.VITE_INFLUXDB_BUCKET || 'gpu_metrics'
};