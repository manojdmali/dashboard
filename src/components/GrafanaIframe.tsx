import React, { useState } from 'react';
import { ExternalLink, Settings, RefreshCw, AlertCircle } from 'lucide-react';

export function GrafanaIframe() {
  const [grafanaUrl, setGrafanaUrl] = useState(import.meta.env.VITE_GRAFANA_URL || 'http://localhost:3000');
  const [showSettings, setShowSettings] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleUrlChange = (newUrl: string) => {
    setGrafanaUrl(newUrl);
    setIsLoading(true);
    setHasError(false);
  };

  const handleIframeLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const handleIframeError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  return (
    <div className="min-h-screen h-full flex flex-col bg-gray-950">
      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-700 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
            <ExternalLink className="w-4 h-4 text-white" />
          </div>
          <h1 className="text-lg font-medium text-white">External Grafana Dashboard</h1>
          {isLoading && (
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Loading...</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-3">
          <a
            href={grafanaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm text-white transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Open in New Tab
          </a>
          
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 hover:bg-gray-700 rounded-lg text-gray-300 hover:text-white transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-gray-800 border-b border-gray-700 p-4">
          <div className="max-w-2xl">
            <h3 className="text-sm font-medium text-white mb-3">Grafana Configuration</h3>
            <div className="flex gap-3">
              <input
                type="url"
                value={grafanaUrl}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder="Enter Grafana URL (e.g., http://localhost:3000)"
                className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:border-blue-400 focus:outline-none"
              />
              <button
                onClick={() => handleUrlChange(grafanaUrl)}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-sm text-white transition-colors"
              >
                Apply
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Make sure the Grafana instance allows iframe embedding and CORS is properly configured.
            </p>
          </div>
        </div>
      )}

      {/* Iframe Container */}
      <div className="flex-1 relative" style={{ minHeight: 'calc(100vh - 80px)', height: '2000px' }}>
        {hasError ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Failed to Load Grafana</h3>
            <p className="text-gray-400 mb-4 max-w-md">
              Unable to load the Grafana dashboard. This might be due to CORS restrictions or the URL being incorrect.
            </p>
            <div className="space-y-2 text-sm text-gray-500">
              <p>• Check if the Grafana URL is correct</p>
              <p>• Ensure Grafana allows iframe embedding</p>
              <p>• Verify CORS settings in Grafana configuration</p>
            </div>
            <button
              onClick={() => handleUrlChange(grafanaUrl)}
              className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm text-white transition-colors"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="w-full h-full overflow-auto">
            <iframe
              src={grafanaUrl}
              className="w-full border-0"
              style={{ height: '2000px', minHeight: '100vh' }}
              onLoad={handleIframeLoad}
              onError={handleIframeError}
              title="Grafana Dashboard"
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
            />
          </div>
        )}
        
        {isLoading && !hasError && (
          <div className="absolute inset-0 bg-gray-950 bg-opacity-75 flex items-center justify-center">
            <div className="text-center">
              <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-4" />
              <p className="text-white">Loading Grafana Dashboard...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}