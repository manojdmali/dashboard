export interface AlertLog {
  timestamp: string;
  metric: string;
  metricName: string;
  value: string;
  threshold: number;
  level: string;
  message: string;
}

class AlertLogger {
  private storageKey = 'gpu-alert-logs';

  logAlert(log: AlertLog): void {
    const logs = this.getLogs();
    logs.push(log);
    localStorage.setItem(this.storageKey, JSON.stringify(logs));
  }

  getLogs(): AlertLog[] {
    const stored = localStorage.getItem(this.storageKey);
    return stored ? JSON.parse(stored) : [];
  }

  getLogsForDate(date: string): AlertLog[] {
    return this.getLogs().filter(log => log.timestamp.startsWith(date));
  }

  getTodayLogs(): AlertLog[] {
    const today = new Date().toISOString().split('T')[0];
    return this.getLogsForDate(today);
  }

  getDailySummary(date?: string): {
    date: string;
    totalAlerts: number;
    criticalCount: number;
    warningCount: number;
    byMetric: Record<string, number>;
    logs: AlertLog[];
  } {
    const targetDate = date || new Date().toISOString().split('T')[0];
    const logs = this.getLogsForDate(targetDate);

    const summary = {
      date: targetDate,
      totalAlerts: logs.length,
      criticalCount: logs.filter(l => l.level === 'CRIT').length,
      warningCount: logs.filter(l => l.level === 'WARN').length,
      byMetric: {} as Record<string, number>,
      logs
    };

    logs.forEach(log => {
      summary.byMetric[log.metricName] = (summary.byMetric[log.metricName] || 0) + 1;
    });

    return summary;
  }

  exportDailySummary(date?: string): string {
    const summary = this.getDailySummary(date);
    
    let report = `GPU Alert Summary - ${summary.date}\n`;
    report += `${'='.repeat(50)}\n\n`;
    report += `Total Alerts: ${summary.totalAlerts}\n`;
    report += `Critical: ${summary.criticalCount}\n`;
    report += `Warning: ${summary.warningCount}\n\n`;
    report += `Alerts by Metric:\n`;
    
    Object.entries(summary.byMetric).forEach(([metric, count]) => {
      report += `  ${metric}: ${count}\n`;
    });
    
    report += `\n${'='.repeat(50)}\n`;
    report += `Detailed Log:\n`;
    report += `${'='.repeat(50)}\n\n`;
    
    summary.logs.forEach(log => {
      report += `[${log.timestamp}] ${log.level} - ${log.metricName}\n`;
      report += `  Value: ${log.value} (Threshold: ${log.threshold})\n`;
      report += `  Message: ${log.message}\n\n`;
    });
    
    return report;
  }

  downloadDailySummary(date?: string): void {
    const report = this.exportDailySummary(date);
    const targetDate = date || new Date().toISOString().split('T')[0];
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gpu-alert-summary-${targetDate}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  clearOldLogs(daysToKeep: number = 30): void {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    const cutoffStr = cutoffDate.toISOString().split('T')[0];
    
    const logs = this.getLogs().filter(log => log.timestamp >= cutoffStr);
    localStorage.setItem(this.storageKey, JSON.stringify(logs));
  }

  clearAllLogs(): void {
    localStorage.removeItem(this.storageKey);
  }
}

export const alertLogger = new AlertLogger();
