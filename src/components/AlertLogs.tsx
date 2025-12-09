import React, { useState, useEffect } from 'react';
import { FileText, Download, Trash2, Calendar, TrendingUp, AlertTriangle } from 'lucide-react';
import { alertLogger } from '../utils/alertLogger';

export function AlertLogs() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [summary, setSummary] = useState(alertLogger.getDailySummary());

  useEffect(() => {
    setSummary(alertLogger.getDailySummary(selectedDate));
  }, [selectedDate]);

  const handleDownload = () => {
    alertLogger.downloadDailySummary(selectedDate);
  };

  const handleClearOld = () => {
    if (confirm('Clear logs older than 30 days?')) {
      alertLogger.clearOldLogs(30);
      setSummary(alertLogger.getDailySummary(selectedDate));
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <FileText className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Alert Logs</h1>
              <p className="text-gray-400">View and export daily alert summaries</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleClearOld}
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors border-2 border-gray-600"
            >
              <Trash2 className="w-4 h-4" />
              Clear Old Logs
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-lg border-2 border-blue-500"
            >
              <Download className="w-5 h-5" />
              Download Summary
            </button>
          </div>
        </div>

        {/* Date Picker */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 border-2 border-gray-600 rounded-xl p-6 shadow-xl">
          <label className="block text-sm font-bold text-white mb-3 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-400" />
            Select Date
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
            className="bg-gray-800 border-2 border-gray-500 rounded-lg px-4 py-3 text-white text-base focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 focus:outline-none transition-all shadow-inner"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 border-2 border-blue-500 rounded-xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="text-gray-300 text-sm font-medium">Total Alerts</div>
            <TrendingUp className="w-5 h-5 text-blue-400" />
          </div>
          <div className="text-4xl font-bold text-blue-400">{summary.totalAlerts}</div>
        </div>

        <div className="bg-gradient-to-br from-red-500/20 to-red-600/20 border-2 border-red-500 rounded-xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="text-gray-300 text-sm font-medium">Critical</div>
            <AlertTriangle className="w-5 h-5 text-red-400" />
          </div>
          <div className="text-4xl font-bold text-red-400">{summary.criticalCount}</div>
        </div>

        <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 border-2 border-yellow-500 rounded-xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="text-gray-300 text-sm font-medium">Warning</div>
            <AlertTriangle className="w-5 h-5 text-yellow-400" />
          </div>
          <div className="text-4xl font-bold text-yellow-400">{summary.warningCount}</div>
        </div>

        <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 border-2 border-purple-500 rounded-xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="text-gray-300 text-sm font-medium">Metrics</div>
            <FileText className="w-5 h-5 text-purple-400" />
          </div>
          <div className="text-4xl font-bold text-purple-400">{Object.keys(summary.byMetric).length}</div>
        </div>
      </div>

      {/* Alerts by Metric */}
      {Object.keys(summary.byMetric).length > 0 && (
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 border-2 border-gray-600 rounded-xl p-6 mb-8 shadow-xl">
          <h3 className="text-xl font-bold text-white mb-4">Alerts by Metric</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(summary.byMetric).map(([metric, count]) => (
              <div key={metric} className="bg-gray-800 border-2 border-gray-600 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">{metric}</div>
                <div className="text-2xl font-bold text-white">{count}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detailed Logs */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 border-2 border-gray-600 rounded-xl p-6 shadow-xl">
        <h3 className="text-xl font-bold text-white mb-4">Detailed Log</h3>
        {summary.logs.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>No alerts logged for this date</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {summary.logs.map((log, index) => (
              <div
                key={index}
                className={`bg-gray-800 border-2 rounded-lg p-4 ${
                  log.level === 'CRIT' ? 'border-red-500' : 'border-yellow-500'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      log.level === 'CRIT' ? 'bg-red-600 text-white' : 'bg-yellow-600 text-white'
                    }`}>
                      {log.level}
                    </span>
                    <span className="text-white font-semibold">{log.metricName}</span>
                  </div>
                  <span className="text-gray-400 text-sm">{log.timestamp}</span>
                </div>
                <div className="text-gray-300 text-sm mb-2">{log.message}</div>
                <div className="flex items-center gap-4 text-xs text-gray-400">
                  <span>Value: <span className="text-white font-semibold">{log.value}</span></span>
                  <span>Threshold: <span className="text-white font-semibold">{log.threshold}</span></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
