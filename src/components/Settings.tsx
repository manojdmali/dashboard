import { useState } from 'react';
import { Bell, Monitor, Thermometer, Save, RefreshCw } from 'lucide-react';
import { DataSourceConfig } from './DataSourceConfig';

export function Settings() {
  const [settings, setSettings] = useState({
    refreshInterval: '2',
    tempWarning: '80',
    tempCritical: '85',
    fanCurve: 'auto',
    powerLimit: '100',
    notifications: true,
    soundAlerts: false,
    startWithSystem: true,
    minimizeToTray: true,
    theme: 'dark',
    dataRetention: '30',
  });

  const handleChange = (key: string, value: string | boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    // Mock save action
    alert('Settings saved successfully!');
  };

  return (
    <div className="p-4 lg:p-6">
      <div className="mb-6">
        <h2 className="text-slate-100 mb-1 text-xl lg:text-2xl font-bold">Settings</h2>
        <p className="text-slate-400 text-sm">Configure monitoring preferences and alerts</p>
      </div>

      <div className="space-y-6">
        {/* Data Source Configuration */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-4 lg:p-6 shadow-xl">
          <DataSourceConfig onConfigChange={(config) => console.log('Config changed:', config)} />
        </div>

        {/* Monitoring Settings */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-4 lg:p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <Monitor className="w-5 h-5 text-cyan-400" />
            <h3 className="text-slate-100 text-lg font-medium">Monitoring Settings</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 mb-2 font-medium">Refresh Interval (seconds)</label>
              <select
                value={settings.refreshInterval}
                onChange={(e) => handleChange('refreshInterval', e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-700/30 rounded-xl px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600"
              >
                <option value="1">1 second</option>
                <option value="2">2 seconds</option>
                <option value="5">5 seconds</option>
                <option value="10">10 seconds</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 mb-2 font-medium">Data Retention (days)</label>
              <input
                type="number"
                value={settings.dataRetention}
                onChange={(e) => handleChange('dataRetention', e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-700/30 rounded-xl px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600"
              />
            </div>
          </div>
        </div>

        {/* Temperature Alerts */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-4 lg:p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <Thermometer className="w-5 h-5 text-orange-400" />
            <h3 className="text-slate-100 text-lg font-medium">Temperature Alerts</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 mb-2 font-medium">Warning Temperature (°C)</label>
              <input
                type="number"
                value={settings.tempWarning}
                onChange={(e) => handleChange('tempWarning', e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-700/30 rounded-xl px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-600"
              />
              <p className="text-slate-500 text-sm mt-1">Show warning when temperature exceeds this value</p>
            </div>

            <div>
              <label className="block text-slate-300 mb-2 font-medium">Critical Temperature (°C)</label>
              <input
                type="number"
                value={settings.tempCritical}
                onChange={(e) => handleChange('tempCritical', e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-700/30 rounded-xl px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-red-600"
              />
              <p className="text-slate-500 text-sm mt-1">Show critical alert when temperature exceeds this value</p>
            </div>
          </div>
        </div>

        {/* Performance Settings */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-4 lg:p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <RefreshCw className="w-5 h-5 text-purple-400" />
            <h3 className="text-slate-100 text-lg font-medium">Performance Settings</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-slate-300 mb-2">Fan Curve Profile</label>
              <select
                value={settings.fanCurve}
                onChange={(e) => handleChange('fanCurve', e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="auto">Auto</option>
                <option value="quiet">Quiet</option>
                <option value="balanced">Balanced</option>
                <option value="performance">Performance</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 mb-2">Power Limit (%)</label>
              <input
                type="range"
                min="50"
                max="120"
                value={settings.powerLimit}
                onChange={(e) => handleChange('powerLimit', e.target.value)}
                className="w-full"
              />
              <div className="flex justify-between text-sm mt-2">
                <span className="text-slate-400">50%</span>
                <span className="text-slate-100">{settings.powerLimit}%</span>
                <span className="text-slate-400">120%</span>
              </div>
              <p className="text-slate-500 text-sm mt-1">Adjust GPU power consumption limit</p>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-4 lg:p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <Bell className="w-5 h-5 text-yellow-400" />
            <h3 className="text-slate-100 text-lg font-medium">Notifications</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-slate-300">Enable Notifications</div>
                <div className="text-slate-500 text-sm">Show desktop notifications for alerts</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifications}
                  onChange={(e) => handleChange('notifications', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-600 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-slate-300">Sound Alerts</div>
                <div className="text-slate-500 text-sm">Play sound for critical alerts</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.soundAlerts}
                  onChange={(e) => handleChange('soundAlerts', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-600 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-slate-300">Start with System</div>
                <div className="text-slate-500 text-sm">Launch monitoring on system startup</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.startWithSystem}
                  onChange={(e) => handleChange('startWithSystem', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-600 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-slate-300">Minimize to Tray</div>
                <div className="text-slate-500 text-sm">Keep running in system tray when closed</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.minimizeToTray}
                  onChange={(e) => handleChange('minimizeToTray', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-600 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl hover:shadow-lg hover:shadow-cyan-500/20 transition-all font-medium"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
