import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/common/PageHeader';
import { AlertCard } from '../components/common/AlertCard';
import { RiskBadge } from '../components/common/RiskBadge';
import { AudioListenButton } from '../components/common/AudioListenButton';
import {
  Bell,
  Flame,
  Sprout,
  HeartPulse,
  Filter,
  CheckCircle2,
  Share2,
  Radio,
  Sparkles,
} from 'lucide-react';

export const AlertsPage: React.FC = () => {
  const { alerts, updateAlertStatus, addToast, selectedVillage } = useApp();

  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const filteredAlerts = alerts.filter((alert) => {
    const matchesStatus = statusFilter === 'All' || alert.status === statusFilter;
    const matchesPriority = priorityFilter === 'All' || alert.priority === priorityFilter;
    const matchesCategory = categoryFilter === 'All' || alert.category === categoryFilter;
    return matchesStatus && matchesPriority && matchesCategory;
  });

  const handleBroadcastAll = () => {
    addToast(
      'Emergency Broadcast Dispatched',
      `Sent synthesized IVR Voice SMS & WhatsApp advisory to 1,284 registered farmers in ${selectedVillage.name}.`,
      'success'
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Multi-Domain Risk Alerts & Advisories"
        subtitle="Automated alerts dispatched across ASHA Health Workers, Village WhatsApp groups, and KVK extension officers."
        badge={`${alerts.filter((a) => a.status !== 'Resolved').length} Active Alerts`}
      >
        <button
          onClick={handleBroadcastAll}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-700 hover:to-rose-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
        >
          <Radio className="w-4 h-4 animate-pulse" />
          <span>Broadcast Urgent Advisory to Village</span>
        </button>
      </PageHeader>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              aria-label="Filter by Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent border-none text-xs font-semibold text-slate-700 p-0 focus:ring-0 cursor-pointer"
            >
              <option value="All">Status: All</option>
              <option value="Active">Active</option>
              <option value="Acknowledged">Acknowledged</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs">
            <select
              aria-label="Filter by Priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-transparent border-none text-xs font-semibold text-slate-700 p-0 focus:ring-0 cursor-pointer"
            >
              <option value="All">Priority: All</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MODERATE">Moderate</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs">
            <select
              aria-label="Filter by Domain"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-transparent border-none text-xs font-semibold text-slate-700 p-0 focus:ring-0 cursor-pointer"
            >
              <option value="All">Domain: All</option>
              <option value="Heat Stress">Heat Stress</option>
              <option value="Crop Disease">Crop Disease</option>
              <option value="Chemical Exposure">Chemical Exposure</option>
              <option value="Cross-Domain">Cross-Domain Compound</option>
            </select>
          </div>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Showing {filteredAlerts.length} of {alerts.length} total alerts
        </div>
      </div>

      {/* Alert Cards List */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-800">No matching alerts</h4>
            <p className="text-xs text-slate-500 mt-0.5">
              All monitored risks under current filters have been acknowledged or resolved.
            </p>
          </div>
        ) : (
          filteredAlerts.map((alert) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              onAcknowledge={(id) => updateAlertStatus(id, 'Acknowledged')}
              onResolve={(id) => updateAlertStatus(id, 'Resolved')}
            />
          ))
        )}
      </div>
    </div>
  );
};
