import { useState } from 'react';
import { Plus, Edit2, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';

interface AlertRule {
  id: string;
  name: string;
  metric: string;
  condition: 'above' | 'below' | 'equals';
  threshold: number;
  enabled: boolean;
  severity: 'info' | 'warning' | 'critical';
}

export function AlertRules() {
  const [rules, setRules] = useState<AlertRule[]>([
    {
      id: '1',
      name: 'High Temperature Warning',
      metric: 'Temperature',
      condition: 'above',
      threshold: 80,
      enabled: true,
      severity: 'warning',
    },
    {
      id: '2',
      name: 'Critical Temperature',
      metric: 'Temperature',
      condition: 'above',
      threshold: 85,
      enabled: true,
      severity: 'critical',
    },
    {
      id: '3',
      name: 'High GPU Usage',
      metric: 'GPU Usage',
      condition: 'above',
      threshold: 95,
      enabled: true,
      severity: 'warning',
    },
    {
      id: '4',
      name: 'Memory Full',
      metric: 'Memory',
      condition: 'above',
      threshold: 90,
      enabled: true,
      severity: 'critical',
    },
    {
      id: '5',
      name: 'Low Fan Speed',
      metric: 'Fan Speed',
      condition: 'below',
      threshold: 30,
      enabled: false,
      severity: 'warning',
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);

  const toggleRule = (id: string) => {
    setRules(prev => prev.map(rule => 
      rule.id === id ? { ...rule, enabled: !rule.enabled } : rule
    ));
  };

  const deleteRule = (id: string) => {
    setRules(prev => prev.filter(rule => rule.id !== id));
  };

  const getSeverityColor = (severity: AlertRule['severity']) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'warning':
        return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      default:
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-slate-100 mb-1">Alert Rules</h3>
          <p className="text-slate-400 text-sm">Configure automated alert triggers</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Rule
        </button>
      </div>

      <div className="space-y-3">
        {rules.map((rule) => (
          <div
            key={rule.id}
            className={`bg-slate-800 border border-slate-700 rounded-lg p-4 transition-all ${
              rule.enabled ? '' : 'opacity-50'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h4 className="text-slate-100">{rule.name}</h4>
                  <span className={`px-2 py-1 rounded text-xs border ${getSeverityColor(rule.severity)}`}>
                    {rule.severity}
                  </span>
                </div>
                <p className="text-slate-400 text-sm">
                  Trigger when <span className="text-slate-300">{rule.metric}</span> is{' '}
                  <span className="text-slate-300">{rule.condition}</span>{' '}
                  <span className="text-slate-300">{rule.threshold}</span>
                  {rule.metric === 'Temperature' && '°C'}
                  {rule.metric === 'GPU Usage' && '%'}
                  {rule.metric === 'Memory' && '%'}
                  {rule.metric === 'Fan Speed' && '%'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleRule(rule.id)}
                  className="text-slate-400 hover:text-slate-100 transition-colors"
                >
                  {rule.enabled ? (
                    <ToggleRight className="w-6 h-6 text-blue-400" />
                  ) : (
                    <ToggleLeft className="w-6 h-6" />
                  )}
                </button>
                <button className="text-slate-400 hover:text-blue-400 transition-colors p-2">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteRule(rule.id)}
                  className="text-slate-400 hover:text-red-400 transition-colors p-2"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-slate-100 mb-4">Add Alert Rule</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-slate-300 mb-2 text-sm">Rule Name</label>
                <input
                  type="text"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="Enter rule name"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-2 text-sm">Metric</label>
                <select className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600">
                  <option>Temperature</option>
                  <option>GPU Usage</option>
                  <option>Memory</option>
                  <option>Fan Speed</option>
                  <option>Power Draw</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 mb-2 text-sm">Condition</label>
                  <select className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600">
                    <option>Above</option>
                    <option>Below</option>
                    <option>Equals</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-2 text-sm">Threshold</label>
                  <input
                    type="number"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    placeholder="0"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 mb-2 text-sm">Severity</label>
                <select className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600">
                  <option>Info</option>
                  <option>Warning</option>
                  <option>Critical</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Rule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
