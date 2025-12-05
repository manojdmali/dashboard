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

  async fetchTimeSeriesData(timeRange: string = '15m'): Promise<any[]> {
    switch (this.config.dataSource) {
      case 'prometheus':
        return this.fetchPrometheusData(timeRange);
      case 'timescaledb':
        return this.fetchTimescaleData(timeRange);
      case 'influxdb':
        return this.fetchInfluxDBData(timeRange);
      case 'mock':
      default:
        return this.getMockTimeSeriesData();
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

  private async fetchInfluxDBData(timeRange: string): Promise<any[]> {
    if (!this.influxConfig) return this.getMockTimeSeriesData();
    
    const query = `from(bucket: "${this.influxConfig.bucket}")
      |> range(start: -${timeRange})
      |> filter(fn: (r) => r._measurement == "gpu_metrics")
      |> pivot(rowKey:["_time"], columnKey: ["_field"], valueColumn: "_value")`;
    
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
      return this.parseInfluxCSV(csvData);
    } catch (error) {
      return this.getMockTimeSeriesData();
    }
  }

  private parseInfluxCSV(csvData: string): any[] {
    const lines = csvData.split('\n').filter(line => line.trim());
    if (lines.length < 2) return this.getMockTimeSeriesData();
    
    const headers = lines[0].split(',');
    const data = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      const row: any = {};
      
      headers.forEach((header, index) => {
        if (header === '_time') {
          const timestamp = new Date(values[index]).getTime();
          row.timestamp = timestamp / 1000;
          row.time = new Date(timestamp).toLocaleTimeString();
        } else if (header.startsWith('DCGM_')) {
          row[header] = Number(parseFloat(values[index]).toFixed(2)) || 0;
        }
      });
      
      if (row.timestamp) data.push(row);
    }
    
    return data.length > 0 ? data : this.getMockTimeSeriesData();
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