import { useState } from 'react';
import { Mail, MessageSquare, Webhook, Bell, CheckCircle, XCircle, Plus, Trash2, Edit2 } from 'lucide-react';

interface Channel {
  id: string;
  type: 'email' | 'slack' | 'webhook' | 'pagerduty';
  name: string;
  enabled: boolean;
  config: Record<string, string>;
}

export function NotificationChannels() {
  const [channels, setChannels] = useState<Channel[]>([
    {
      id: '1',
      type: 'email',
      name: 'DevOps Team Email',
      enabled: true,
      config: { recipients: 'devops@company.com, alerts@company.com' },
    },
    {
      id: '2',
      type: 'slack',
      name: 'GPU Alerts Channel',
      enabled: true,
      config: { channel: '#gpu-alerts', webhook: 'https://hooks.slack.com/...' },
    },
    {
      id: '3',
      type: 'webhook',
      name: 'Custom Webhook',
      enabled: false,
      config: { url: 'https://api.company.com/alerts' },
    },
    {
      id: '4',
      type: 'pagerduty',
      name: 'PagerDuty Critical',
      enabled: true,
      config: { integration_key: 'R0XXXXXXXXXXXXX' },
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);

  const toggleChannel = (id: string) => {
    setChannels(prev => prev.map(ch => 
      ch.id === id ? { ...ch, enabled: !ch.enabled } : ch
    ));
  };

  const deleteChannel = (id: string) => {
    setChannels(prev => prev.filter(ch => ch.id !== id));
  };

  const getChannelIcon = (type: Channel['type']) => {
    switch (type) {
      case 'email':
        return <Mail className="w-5 h-5" />;
      case 'slack':
        return <MessageSquare className="w-5 h-5" />;
      case 'webhook':
        return <Webhook className="w-5 h-5" />;
      case 'pagerduty':
        return <Bell className="w-5 h-5" />;
    }
  };

  const getChannelColor = (type: Channel['type']) => {
    switch (type) {
      case 'email':
        return 'from-blue-500/10 to-cyan-500/5 border-blue-500/30';
      case 'slack':
        return 'from-purple-500/10 to-pink-500/5 border-purple-500/30';
      case 'webhook':
        return 'from-orange-500/10 to-amber-500/5 border-orange-500/30';
      case 'pagerduty':
        return 'from-red-500/10 to-pink-500/5 border-red-500/30';
    }
  };

  const getIconColor = (type: Channel['type']) => {
    switch (type) {
      case 'email':
        return 'bg-blue-500/20 text-blue-400';
      case 'slack':
        return 'bg-purple-500/20 text-purple-400';
      case 'webhook':
        return 'bg-orange-500/20 text-orange-400';
      case 'pagerduty':
        return 'bg-red-500/20 text-red-400';
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-slate-100 text-lg mb-1">Notification Channels</h3>
          <p className="text-slate-400 text-sm">Configure where alerts are sent</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl hover:from-cyan-500 hover:to-blue-500 transition-all shadow-lg"
        >
          <Plus className="w-4 h-4" />
          Add Channel
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {channels.map((channel) => (
          <div
            key={channel.id}
            className={`bg-gradient-to-br ${getChannelColor(channel.type)} border rounded-2xl p-6 shadow-xl backdrop-blur-xl ${
              !channel.enabled ? 'opacity-50' : ''
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 ${getIconColor(channel.type)} rounded-xl flex items-center justify-center`}>
                  {getChannelIcon(channel.type)}
                </div>
                <div>
                  <h4 className="text-slate-100">{channel.name}</h4>
                  <p className="text-slate-400 text-sm capitalize">{channel.type}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {channel.enabled ? (
                  <CheckCircle className="w-5 h-5 text-green-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-slate-500" />
                )}
              </div>
            </div>

            <div className="space-y-2 mb-4">
              {Object.entries(channel.config).map(([key, value]) => (
                <div key={key} className="flex justify-between text-sm">
                  <span className="text-slate-400 capitalize">{key}:</span>
                  <span className="text-slate-300 truncate ml-2 max-w-[200px]">{value}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-4 border-t border-slate-700/30">
              <button
                onClick={() => toggleChannel(channel.id)}
                className={`flex-1 px-3 py-2 rounded-lg text-sm transition-colors ${
                  channel.enabled
                    ? 'bg-slate-700/30 text-slate-300 hover:bg-slate-700/50'
                    : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                }`}
              >
                {channel.enabled ? 'Disable' : 'Enable'}
              </button>
              <button className="p-2 hover:bg-slate-700/30 rounded-lg transition-colors">
                <Edit2 className="w-4 h-4 text-slate-400" />
              </button>
              <button
                onClick={() => deleteChannel(channel.id)}
                className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4 text-red-400" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-slate-100 mb-6 text-xl">Add Notification Channel</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-slate-300 mb-2 text-sm">Channel Type</label>
                <select className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500">
                  <option>Email</option>
                  <option>Slack</option>
                  <option>Webhook</option>
                  <option>PagerDuty</option>
                  <option>Microsoft Teams</option>
                  <option>Discord</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 mb-2 text-sm">Channel Name</label>
                <input
                  type="text"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  placeholder="e.g., Production Alerts"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-2 text-sm">Configuration</label>
                <textarea
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  rows={3}
                  placeholder="Email addresses, webhook URL, etc."
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-3 bg-slate-800 text-slate-300 rounded-xl hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl hover:from-cyan-500 hover:to-blue-500 transition-all shadow-lg"
              >
                Add Channel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
