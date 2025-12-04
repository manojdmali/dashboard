import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Settings, Database, Activity } from 'lucide-react';

interface DataSourceConfigProps {
  onConfigChange?: (config: any) => void;
}

export const DataSourceConfig: React.FC<DataSourceConfigProps> = ({ onConfigChange }) => {
  const [dataSource, setDataSource] = useState<'mock' | 'prometheus' | 'timescaledb'>('mock');
  const [prometheusUrl, setPrometheusUrl] = useState('https://demo.promlabs.com');
  const [apiUrl, setApiUrl] = useState('http://localhost:3001/api');
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [isTestingConnection, setIsTestingConnection] = useState(false);

  useEffect(() => {
    // Load from environment or localStorage
    const savedDataSource = localStorage.getItem('dataSource') || 'mock';
    const savedPrometheusUrl = localStorage.getItem('prometheusUrl') || 'https://demo.promlabs.com';
    const savedApiUrl = localStorage.getItem('apiUrl') || 'http://localhost:3001/api';

    setDataSource(savedDataSource as any);
    setPrometheusUrl(savedPrometheusUrl);
    setApiUrl(savedApiUrl);
  }, []);

  const testConnection = async () => {
    setIsTestingConnection(true);
    setIsConnected(null);

    try {
      let testUrl = '';
      
      switch (dataSource) {
        case 'prometheus':
          testUrl = `${prometheusUrl}/api/v1/query?query=up`;
          break;
        case 'timescaledb':
          testUrl = `${apiUrl}/health`;
          break;
        case 'mock':
          setIsConnected(true);
          setIsTestingConnection(false);
          return;
      }

      const response = await fetch(testUrl);
      setIsConnected(response.ok);
    } catch (error) {
      setIsConnected(false);
    } finally {
      setIsTestingConnection(false);
    }
  };

  const saveConfiguration = () => {
    const config = {
      dataSource,
      prometheusUrl,
      apiUrl
    };

    // Save to localStorage
    localStorage.setItem('dataSource', dataSource);
    localStorage.setItem('prometheusUrl', prometheusUrl);
    localStorage.setItem('apiUrl', apiUrl);

    // Notify parent component
    onConfigChange?.(config);

    // Show success message
    alert('Configuration saved! Please refresh the page to apply changes.');
  };

  const getStatusIcon = () => {
    if (isConnected === null) return <Settings className="h-4 w-4" />;
    if (isConnected) return <CheckCircle className="h-4 w-4 text-green-500" />;
    return <AlertCircle className="h-4 w-4 text-red-500" />;
  };

  const getStatusText = () => {
    if (isTestingConnection) return 'Testing...';
    if (isConnected === null) return 'Not tested';
    if (isConnected) return 'Connected';
    return 'Connection failed';
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Database className="w-5 h-5 text-blue-400" />
        <h3 className="text-slate-100">Data Source Configuration</h3>
      </div>
      <div className="space-y-6">
        {/* Data Source Selection */}
        <div className="space-y-2">
          <label className="block text-slate-300 mb-2">Data Source</label>
          <select
            value={dataSource}
            onChange={(e) => setDataSource(e.target.value as any)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="mock">Mock Data (Demo)</option>
            <option value="prometheus">Prometheus</option>
            <option value="timescaledb">TimescaleDB</option>
          </select>
        </div>

        {/* Prometheus Configuration */}
        {dataSource === 'prometheus' && (
          <div className="space-y-4 p-4 border border-slate-700 rounded-lg bg-slate-800">
            <h4 className="text-slate-100 font-medium">Prometheus Configuration</h4>
            <div className="space-y-2">
              <label className="block text-slate-300 mb-2">Prometheus URL</label>
              <input
                type="text"
                value={prometheusUrl}
                onChange={(e) => setPrometheusUrl(e.target.value)}
                placeholder="https://demo.promlabs.com"
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <p className="text-sm text-slate-400">
                Default uses Prometheus Labs demo server with live data
              </p>
            </div>
            
            <div className="p-3 border border-slate-600 rounded-lg bg-slate-700">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-yellow-400 mt-0.5" />
                <div className="text-sm text-slate-300">
                  <strong className="text-yellow-400">Demo Mode:</strong> Currently using the 'up' metric from Prometheus demo. 
                  In production, configure queries for DCGM GPU metrics like:
                  <code className="block mt-1 text-xs bg-slate-600 p-1 rounded text-slate-200">
                    DCGM_FI_DEV_GPU_UTIL, DCGM_FI_DEV_GPU_TEMP, DCGM_FI_DEV_POWER_USAGE
                  </code>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TimescaleDB Configuration */}
        {dataSource === 'timescaledb' && (
          <div className="space-y-4 p-4 border border-slate-700 rounded-lg bg-slate-800">
            <h4 className="text-slate-100 font-medium">TimescaleDB Configuration</h4>
            <div className="space-y-2">
              <label className="block text-slate-300 mb-2">API URL</label>
              <input
                type="text"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                placeholder="http://localhost:3001/api"
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        )}

        {/* Mock Data Info */}
        {dataSource === 'mock' && (
          <div className="p-3 border border-slate-600 rounded-lg bg-slate-700">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-green-400" />
              <span className="text-sm text-slate-300">
                Using simulated GPU metrics for demonstration. No external connection required.
              </span>
            </div>
          </div>
        )}

        {/* Connection Status */}
        <div className="flex items-center justify-between p-3 border border-slate-700 rounded-lg bg-slate-800">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <span className="text-sm font-medium text-slate-300">Connection Status</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 rounded text-xs font-medium ${
              isConnected ? 'bg-green-600 text-white' : 
              isConnected === false ? 'bg-red-600 text-white' : 'bg-slate-600 text-slate-300'
            }`}>
              {getStatusText()}
            </span>
            <button
              onClick={testConnection}
              disabled={isTestingConnection}
              className="px-3 py-1 text-sm bg-slate-700 border border-slate-600 text-slate-300 rounded hover:bg-slate-600 disabled:opacity-50"
            >
              Test Connection
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-4">
          <button
            onClick={saveConfiguration}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Save Configuration
          </button>
          <button
            onClick={testConnection}
            disabled={isTestingConnection}
            className="px-4 py-2 bg-slate-700 border border-slate-600 text-slate-300 rounded-lg hover:bg-slate-600 disabled:opacity-50"
          >
            Test & Save
          </button>
        </div>

        {/* Quick Setup Presets */}
        <div className="space-y-2">
          <label className="block text-slate-300 mb-2">Quick Setup</label>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => {
                setDataSource('prometheus');
                setPrometheusUrl('https://demo.promlabs.com');
              }}
              className="px-3 py-1 text-sm bg-slate-700 border border-slate-600 text-slate-300 rounded hover:bg-slate-600"
            >
              Prometheus Demo
            </button>
            <button
              onClick={() => {
                setDataSource('prometheus');
                setPrometheusUrl('http://localhost:9090');
              }}
              className="px-3 py-1 text-sm bg-slate-700 border border-slate-600 text-slate-300 rounded hover:bg-slate-600"
            >
              Local Prometheus
            </button>
            <button
              onClick={() => {
                setDataSource('mock');
              }}
              className="px-3 py-1 text-sm bg-slate-700 border border-slate-600 text-slate-300 rounded hover:bg-slate-600"
            >
              Demo Mode
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};