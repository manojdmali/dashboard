import { useState, useEffect, useCallback } from 'react';
import { GPUMonitoringAPI, defaultAPIConfig, GPUMetrics, ServerMetrics, APIConfig } from '../services/api';

export interface UseAPIOptions {
  autoRefresh?: boolean;
  refreshInterval?: number;
  timeRange?: string;
}

export const useAPI = (options: UseAPIOptions = {}) => {
  const {
    autoRefresh = true,
    refreshInterval = 5000,
    timeRange = '15m'
  } = options;

  // Create API config from localStorage or defaults
  const createAPIConfig = (): APIConfig => {
    const savedDataSource = localStorage.getItem('dataSource');
    const savedPrometheusUrl = localStorage.getItem('prometheusUrl');
    const savedApiUrl = localStorage.getItem('apiUrl');

    return {
      ...defaultAPIConfig,
      dataSource: (savedDataSource as any) || defaultAPIConfig.dataSource,
      prometheusUrl: savedPrometheusUrl || defaultAPIConfig.prometheusUrl,
      baseUrl: savedApiUrl || defaultAPIConfig.baseUrl
    };
  };

  const [api] = useState(() => new GPUMonitoringAPI(createAPIConfig()));
  const [timeSeriesData, setTimeSeriesData] = useState<any[]>([]);
  const [gpuDevices, setGpuDevices] = useState<GPUMetrics[]>([]);
  const [servers, setServers] = useState<ServerMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const [timeSeriesData, gpuData, serverData] = await Promise.all([
        api.fetchTimeSeriesData(timeRange),
        api.fetchGPUDevices(),
        api.fetchServers()
      ]);
      
      setTimeSeriesData(timeSeriesData);
      setGpuDevices(gpuData);
      setServers(serverData);
      setLastUpdate(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [api, timeRange]);

  const refreshData = useCallback(async () => {
    try {
      const [newTimeSeriesData, newGpuData] = await Promise.all([
        api.fetchTimeSeriesData(timeRange),
        api.fetchGPUDevices()
      ]);
      
      setTimeSeriesData(newTimeSeriesData);
      setGpuDevices(newGpuData);
      setLastUpdate(new Date());
    } catch (err) {
      console.error('Failed to refresh data:', err);
    }
  }, [api, timeRange]);

  // Initial data load
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto refresh
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(refreshData, refreshInterval);
    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, refreshData]);

  return {
    timeSeriesData,
    gpuDevices,
    servers,
    loading,
    error,
    lastUpdate,
    refetch: fetchData,
    refresh: refreshData
  };
};