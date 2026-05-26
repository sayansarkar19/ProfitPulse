import { useEffect, useState } from 'react';
import ActionLogList from '../components/ActionLog';
import { api } from '../api/servicenow';
import type { ActionLog } from '../types';
import { Zap, Plus } from 'lucide-react';

export default function ActionCenter() {
  const [actions, setActions] = useState<ActionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(false);

  useEffect(() => {
    async function loadData() {
      const data = await api.getActions();
      setActions(data);
      setLoading(false);
    }
    loadData();
  }, []);

  async function handleTrigger() {
    setTriggering(true);
    await api.triggerAction('SKU-001');

    // Add a new action to the top of the list
    const newAction: ActionLog = {
      id: `ACT-${String(actions.length + 1).padStart(3, '0')}`,
      trigger: 'Manual override — Coffee margin protection',
      action: 'RFQ dispatched to 5 alternate suppliers via ServiceNow',
      status: 'in-progress',
      timestamp: 'just now',
      affectedSKUs: 3,
    };
    setActions([newAction, ...actions]);
    setTriggering(false);
  }

  if (loading) {
    return <div className="text-gray-400">Loading actions...</div>;
  }

  const stats = {
    total: actions.length,
    inProgress: actions.filter((a) => a.status === 'in-progress').length,
    completed: actions.filter((a) => a.status === 'completed').length,
  };

  return (
    <div>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Action Center</h1>
          <p className="text-gray-400">Track every automated response and workflow</p>
        </div>
        <button
          onClick={handleTrigger}
          disabled={triggering}
          className="flex items-center gap-2 bg-pulse-accent text-pulse-bg px-4 py-2.5 rounded-lg font-semibold hover:bg-pulse-accent/90 transition-colors disabled:opacity-50"
        >
          {triggering ? (
            <>
              <div className="w-4 h-4 border-2 border-pulse-bg border-t-transparent rounded-full animate-spin" />
              Triggering...
            </>
          ) : (
            <>
              <Plus size={18} />
              Trigger Action
            </>
          )}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-pulse-card rounded-xl p-5 border border-gray-800">
          <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
            <Zap size={14} /> Total Actions
          </div>
          <p className="text-2xl font-bold">{stats.total}</p>
        </div>
        <div className="bg-pulse-card rounded-xl p-5 border border-gray-800">
          <div className="flex items-center gap-2 text-pulse-accent text-sm mb-1">
            <div className="w-2 h-2 bg-pulse-accent rounded-full animate-pulse" />
            In Progress
          </div>
          <p className="text-2xl font-bold">{stats.inProgress}</p>
        </div>
        <div className="bg-pulse-card rounded-xl p-5 border border-gray-800">
          <div className="flex items-center gap-2 text-pulse-success text-sm mb-1">
            ✓ Completed
          </div>
          <p className="text-2xl font-bold">{stats.completed}</p>
        </div>
      </div>

      <ActionLogList actions={actions} />
    </div>
  );
}