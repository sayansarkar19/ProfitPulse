import { useEffect, useState } from 'react';
import ActionLogList from '../components/ActionLog';
import { api } from '../api/servicenow';
import type { ActionLog } from '../types';
import { Zap, Plus, CheckCircle2 } from 'lucide-react';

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
    try {
      await api.triggerAction('SKU-001');
      const refreshed = await api.getActions();
      setActions(refreshed);
    } finally {
      setTriggering(false);
    }
  }

  if (loading) {
    return <div className="text-pulse-muted">Loading actions...</div>;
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
          <h1 className="text-3xl font-bold text-pulse-text mb-2">Action Center</h1>
          <p className="text-pulse-muted">Track every automated response and workflow</p>
        </div>
        <button
          onClick={handleTrigger}
          disabled={triggering}
          className="flex items-center gap-2 bg-pulse-accent text-white px-4 py-2.5 rounded-lg font-semibold hover:bg-cyan-700 transition-colors disabled:opacity-50 shadow-pulse-card"
        >
          {triggering ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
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
        <div className="bg-pulse-card rounded-xl p-5 border border-pulse-border shadow-pulse-card">
          <div className="flex items-center gap-2 text-pulse-muted text-sm mb-1 font-medium">
            <Zap size={14} /> Total Actions
          </div>
          <p className="text-2xl font-bold text-pulse-text">{stats.total}</p>
        </div>
        <div className="bg-pulse-card rounded-xl p-5 border border-pulse-border shadow-pulse-card">
          <div className="flex items-center gap-2 text-pulse-accent text-sm mb-1 font-medium">
            <div className="w-2 h-2 bg-pulse-accent rounded-full animate-pulse" />
            In Progress
          </div>
          <p className="text-2xl font-bold text-pulse-text">{stats.inProgress}</p>
        </div>
        <div className="bg-pulse-card rounded-xl p-5 border border-pulse-border shadow-pulse-card">
          <div className="flex items-center gap-2 text-pulse-success text-sm mb-1 font-medium">
            <CheckCircle2 size={14} /> Completed
          </div>
          <p className="text-2xl font-bold text-pulse-text">{stats.completed}</p>
        </div>
      </div>

      <ActionLogList actions={actions} />
    </div>
  );
}
