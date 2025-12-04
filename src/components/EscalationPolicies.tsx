import { useState } from 'react';
import { Users, Clock, AlertTriangle, Plus, Trash2, X, Save } from 'lucide-react';
import { toast } from 'sonner';

interface EscalationPolicy {
  id: string;
  name: string;
  enabled: boolean;
  levels: {
    level: number;
    waitTime: number;
    notifyChannels: string[];
  }[];
}

export function EscalationPolicies() {
  const [policies, setPolicies] = useState<EscalationPolicy[]>([
    {
      id: '1',
      name: 'Critical GPU Alerts',
      enabled: true,
      levels: [
        { level: 1, waitTime: 0, notifyChannels: ['Slack', 'Email'] },
        { level: 2, waitTime: 5, notifyChannels: ['PagerDuty', 'SMS'] },
        { level: 3, waitTime: 15, notifyChannels: ['Phone Call', 'Manager Email'] },
      ],
    },
    {
      id: '2',
      name: 'Warning Alerts',
      enabled: true,
      levels: [
        { level: 1, waitTime: 0, notifyChannels: ['Slack'] },
        { level: 2, waitTime: 30, notifyChannels: ['Email'] },
      ],
    },
  ]);
  
  const [showAddPolicy, setShowAddPolicy] = useState(false);
  const [newPolicy, setNewPolicy] = useState({
    name: '',
    enabled: true,
    levels: [{ level: 1, waitTime: 0, notifyChannels: [''] }]
  });

  const handleAddPolicy = () => {
    if (!newPolicy.name) {
      toast.error('Please enter a policy name');
      return;
    }

    const policy: EscalationPolicy = {
      id: Date.now().toString(),
      name: newPolicy.name,
      enabled: newPolicy.enabled,
      levels: newPolicy.levels.filter(level => level.notifyChannels[0])
    };

    setPolicies(prev => [...prev, policy]);
    setNewPolicy({ name: '', enabled: true, levels: [{ level: 1, waitTime: 0, notifyChannels: [''] }] });
    setShowAddPolicy(false);
    toast.success(`Escalation policy "${policy.name}" created`);
  };

  const handleDeletePolicy = (id: string) => {
    const policy = policies.find(p => p.id === id);
    setPolicies(prev => prev.filter(p => p.id !== id));
    toast.success(`Policy "${policy?.name}" deleted`);
  };

  const handleTogglePolicy = (id: string) => {
    setPolicies(prev => prev.map(p => 
      p.id === id ? { ...p, enabled: !p.enabled } : p
    ));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-slate-100 text-lg mb-1">Escalation Policies</h3>
          <p className="text-slate-400 text-sm">Define how alerts escalate if not acknowledged</p>
        </div>
        <button 
          onClick={() => setShowAddPolicy(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-xl hover:from-orange-500 hover:to-red-500 transition-all shadow-lg"
        >
          <Plus className="w-4 h-4" />
          Add Policy
        </button>
      </div>

      <div className="space-y-4">
        {policies.map((policy) => (
          <div
            key={policy.id}
            className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-6 shadow-xl"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-500/20 rounded-xl flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-orange-400" />
                </div>
                <div>
                  <h4 className="text-slate-100">{policy.name}</h4>
                  <p className="text-slate-400 text-sm">{policy.levels.length} escalation levels</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleTogglePolicy(policy.id)}
                  className={`px-3 py-1 rounded-full text-xs transition-colors ${
                    policy.enabled
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30'
                      : 'bg-slate-700/30 text-slate-400 hover:bg-slate-600/30'
                  }`}
                >
                  {policy.enabled ? 'Enabled' : 'Disabled'}
                </button>
                <button 
                  onClick={() => handleDeletePolicy(policy.id)}
                  className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {policy.levels.map((level, index) => (
                <div
                  key={level.level}
                  className="bg-slate-800/30 border border-slate-700/30 rounded-xl p-4 relative"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 bg-cyan-500/20 rounded-lg flex items-center justify-center border border-cyan-500/30">
                      <span className="text-cyan-400 text-sm">L{level.level}</span>
                    </div>
                    <div className="flex-1 grid grid-cols-3 gap-4">
                      <div>
                        <div className="text-slate-500 text-xs mb-1">Wait Time</div>
                        <div className="flex items-center gap-2 text-slate-300">
                          <Clock className="w-4 h-4 text-slate-400" />
                          {level.waitTime === 0 ? 'Immediate' : `${level.waitTime} min`}
                        </div>
                      </div>
                      <div className="col-span-2">
                        <div className="text-slate-500 text-xs mb-1">Notification Channels</div>
                        <div className="flex flex-wrap gap-2">
                          {level.notifyChannels.map((channel, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs border border-blue-500/30"
                            >
                              {channel}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  {index < policy.levels.length - 1 && (
                    <div className="absolute left-8 top-full w-0.5 h-3 bg-slate-700"></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Add Policy Modal */}
      {showAddPolicy && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-slate-100 text-lg">Add Escalation Policy</h3>
              <button
                onClick={() => setShowAddPolicy(false)}
                className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-slate-400 text-sm mb-2">Policy Name *</label>
                <input
                  type="text"
                  value={newPolicy.name}
                  onChange={(e) => setNewPolicy({ ...newPolicy, name: e.target.value })}
                  placeholder="Critical GPU Temperature Escalation"
                  className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-sm mb-3">Notification Channel</label>
                <select
                  value={newPolicy.levels[0]?.notifyChannels[0] || ''}
                  onChange={(e) => setNewPolicy(prev => ({
                    ...prev,
                    levels: [{ level: 1, waitTime: 0, notifyChannels: [e.target.value] }]
                  }))}
                  className="w-full bg-slate-800/50 border border-slate-700/30 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-600"
                >
                  <option value="">Select Channel</option>
                  <option value="Slack">Slack</option>
                  <option value="Email">Email</option>
                  <option value="SMS">SMS</option>
                  <option value="PagerDuty">PagerDuty</option>
                  <option value="Phone Call">Phone Call</option>
                  <option value="Teams">Microsoft Teams</option>
                </select>
              </div>

              <button
                onClick={handleAddPolicy}
                className="w-full px-4 py-2 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg hover:from-orange-500 hover:to-red-500 transition-all flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                Create Policy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
