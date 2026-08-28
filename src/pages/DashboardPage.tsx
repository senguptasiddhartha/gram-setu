import React from 'react';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { AlertCard } from '../components/common/AlertCard';
import { VillageMap } from '../components/common/VillageMap';
import { AudioListenButton } from '../components/common/AudioListenButton';
import { RiskBadge } from '../components/common/RiskBadge';
import {
  Users,
  HeartPulse,
  Bell,
  AlertTriangle,
  MapPin,
  RefreshCw,
  Sprout,
  Activity,
  Flame,
  Droplets,
  ThermometerSun,
  ShieldCheck,
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

interface DashboardPageProps {
  onNavigate: (page: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const {
    t,
    selectedVillage,
    alerts,
    farmers,
    healthScreenings,
    role,
    currentCrossDomainRisk,
    updateAlertStatus,
    setSelectedFarmerId,
  } = useApp();

  // 7-day Multi-Domain Trend Data (Realistic Assam agro-climatic pattern)
  const multiRiskTrendData = [
    { day: 'Mon', heatRisk: 52, cropRisk: 44, healthRisk: 48, envRisk: 35 },
    { day: 'Tue', heatRisk: 58, cropRisk: 51, healthRisk: 52, envRisk: 40 },
    { day: 'Wed', heatRisk: 65, cropRisk: 58, healthRisk: 60, envRisk: 45 },
    { day: 'Thu', heatRisk: 72, cropRisk: 64, healthRisk: 68, envRisk: 52 },
    { day: 'Fri', heatRisk: 78, cropRisk: 69, healthRisk: 72, envRisk: 58 },
    { day: 'Sat', heatRisk: 84, cropRisk: 73, healthRisk: 75, envRisk: 62 },
    { day: 'Sun (Today)', heatRisk: selectedVillage.heatRisk || 82, cropRisk: selectedVillage.agriculturalRisk || 71, healthRisk: selectedVillage.healthRisk || 76, envRisk: 65 },
  ];

  const priorityAlerts = alerts.filter((a) => a.priority === 'HIGH' || a.priority === 'CRITICAL');
  const highPriorityCasesCount = farmers.filter((f) => f.riskCategory === 'HIGH' || f.riskCategory === 'CRITICAL').length;

  const advisorySpokenText = `RuralPulse Intelligence Directive for ${selectedVillage.name}: ${currentCrossDomainRisk.whyThisMatters} Recommended primary action: Reschedule heavy agricultural labor away from peak midday sun and provide electrolytic hydration for exposed laborers.`;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Rural Risk Command Center"
        subtitle={`Low-bandwidth predictive telemetry monitoring ${selectedVillage.name} cluster, ${selectedVillage.district}, Assam.`}
        badge="Integrated Live Stream"
      >
        <button
          onClick={() => onNavigate('cross-domain')}
          className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
        >
          <Activity className="w-3.5 h-3.5 text-teal-400" />
          <span>Cross-Domain Engine</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </PageHeader>

      {/* Role Banner if not Admin */}
      {role !== 'administrator' && (
        <div className="bg-gradient-to-r from-teal-900 to-slate-900 text-white rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-teal-500/20 rounded-lg border border-teal-400/30">
              {role === 'farmer' && <Sprout className="w-5 h-5 text-teal-300" />}
              {role === 'health_worker' && <HeartPulse className="w-5 h-5 text-rose-300" />}
              {role === 'agri_officer' && <Activity className="w-5 h-5 text-emerald-300" />}
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-teal-300 font-bold">
                Tailored Viewpoint: {role === 'farmer' ? 'Kisan (Farmer)' : role === 'health_worker' ? 'ASHA / ANM Supervisor' : 'Agri Officer (KVK)'}
              </div>
              <div className="text-sm font-semibold text-slate-100">
                {role === 'farmer'
                  ? 'Showing your farm plot advisories, heat alerts, and health screening follow-ups.'
                  : role === 'health_worker'
                  ? 'Focusing on high-heat vulnerable workers, pending screenings, and PHC referrals.'
                  : 'Focusing on regional crop disease indices, soil moisture, and microclimate alerts.'}
              </div>
            </div>
          </div>
          <button
            onClick={() => onNavigate(role === 'farmer' ? 'farmers' : role === 'health_worker' ? 'health-workers' : 'agri-intelligence')}
            className="px-3 py-1.5 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg text-xs font-bold shrink-0 transition-colors"
          >
            Open Dedicated Module
          </button>
        </div>
      )}

      {/* Top KPI Cards (6 metrics) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <StatCard
          title="Registered Farmers"
          value={selectedVillage.registeredFarmers.toLocaleString()}
          subtext="+34 enrolled this month"
          trend={{ value: '+2.8%', direction: 'up', isPositive: true }}
          icon={<Users className="w-4 h-4" />}
          iconBg="bg-teal-50 text-teal-700 border-teal-200"
          onClick={() => onNavigate('farmers')}
        />
        <StatCard
          title="Health Workers"
          value={selectedVillage.healthWorkersCount}
          subtext="ASHA / ANM active"
          trend={{ value: '100% active', direction: 'neutral' }}
          icon={<HeartPulse className="w-4 h-4" />}
          iconBg="bg-rose-50 text-rose-700 border-rose-200"
          onClick={() => onNavigate('health-workers')}
        />
        <StatCard
          title="Active Alerts"
          value={alerts.filter((a) => a.status !== 'Resolved').length}
          subtext="4 require immediate action"
          trend={{ value: '+4 new', direction: 'up', isPositive: false }}
          icon={<Bell className="w-4 h-4" />}
          iconBg="bg-amber-50 text-amber-700 border-amber-200"
          badgeText="Live"
          badgeColor="bg-rose-100 text-rose-800"
          onClick={() => onNavigate('alerts')}
        />
        <StatCard
          title="High Priority Cases"
          value={highPriorityCasesCount}
          subtext="Occupational risk > 60"
          trend={{ value: 'Critical focus', direction: 'up', isPositive: false }}
          icon={<AlertTriangle className="w-4 h-4" />}
          iconBg="bg-rose-50 text-rose-700 border-rose-200"
          onClick={() => onNavigate('farmers')}
        />
        <StatCard
          title="Farm Area Monitored"
          value="3,842 ac"
          subtext="Paddy & Horticulture"
          trend={{ value: '62% Kharif', direction: 'neutral' }}
          icon={<Sprout className="w-4 h-4" />}
          iconBg="bg-emerald-50 text-emerald-700 border-emerald-200"
          onClick={() => onNavigate('agri-intelligence')}
        />
        <StatCard
          title="Data Sync Rate"
          value="94.7%"
          subtext="Low-bandwidth edge mesh"
          trend={{ value: 'Dexie DB', direction: 'up', isPositive: true }}
          icon={<RefreshCw className="w-4 h-4" />}
          iconBg="bg-indigo-50 text-indigo-700 border-indigo-200"
          onClick={() => onNavigate('offline-sync')}
        />
      </div>

      {/* Large Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 1. Rural Risk Overview Multi-Domain Chart (7 Columns) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-teal-600" />
                  Rural Risk Overview (Last 7 Days)
                </h3>
                <p className="text-xs text-slate-500">
                  Daily tracking of heat, crop disease, health symptoms & environmental stressors.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-mono text-slate-400 bg-slate-50 px-2 py-0.5 rounded border">
                  0-100 Risk Scale
                </span>
              </div>
            </div>

            <div className="h-64 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={multiRiskTrendData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorHeat" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorCrop" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorHealth" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="5%" stopColor="#e11d48" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#e11d48" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                      border: 'none',
                    }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Area
                    type="monotone"
                    dataKey="heatRisk"
                    name="Occupational Heat Risk"
                    stroke="#f97316"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorHeat)"
                  />
                  <Area
                    type="monotone"
                    dataKey="cropRisk"
                    name="Paddy / Crop Disease Risk"
                    stroke="#059669"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorCrop)"
                  />
                  <Area
                    type="monotone"
                    dataKey="healthRisk"
                    name="Worker Health Symptoms"
                    stroke="#e11d48"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorHealth)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 bg-slate-50/60 -mx-5 -mb-5 p-3 rounded-b-xl flex items-center justify-between text-xs text-slate-600">
            <span className="font-semibold text-slate-700">
              Compounding Surge: Heat Stress + Fungal Humidity peak today (Sun).
            </span>
            <button
              onClick={() => onNavigate('cross-domain')}
              className="text-teal-700 font-bold hover:underline flex items-center gap-1"
            >
              Analyze Intersection <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* 2. AI Intelligence Directives & Intersection Summary (5 Columns) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 text-white rounded-xl p-5 shadow-sm border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-teal-500/20 border border-teal-500/40 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-teal-300" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">
                    AI Cross-Domain Directives
                  </h3>
                  <p className="text-[11px] text-teal-400">
                    Calculated from Weather + Crop + Worker Health
                  </p>
                </div>
              </div>
              <RiskBadge level={currentCrossDomainRisk.riskCategory} score={currentCrossDomainRisk.communityRiskScore} />
            </div>

            {/* Why This Matters Box */}
            <div className="mt-4 bg-slate-800/80 rounded-xl p-3.5 border border-slate-700/70">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] uppercase font-bold text-teal-300 tracking-wider">
                  Why This Matters (Judicial Intelligence)
                </span>
                <AudioListenButton textToRead={advisorySpokenText} label="Listen" variant="secondary" />
              </div>
              <p className="text-xs text-slate-200 leading-relaxed font-sans">
                {currentCrossDomainRisk.whyThisMatters}
              </p>
            </div>

            {/* Synchronized 3 Top Directives */}
            <div className="mt-3.5 space-y-2">
              {currentCrossDomainRisk.recommendations.slice(0, 3).map((rec, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-slate-800/50 border border-slate-700/50 flex items-start gap-2.5 text-xs"
                >
                  <span className="w-5 h-5 rounded-full bg-teal-900 text-teal-300 border border-teal-700 font-mono font-bold flex items-center justify-center shrink-0 text-[11px] mt-0.5">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-bold text-slate-100 flex items-center gap-2">
                      <span>{rec.title}</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-700 text-slate-300 uppercase font-mono">
                        {rec.domain}
                      </span>
                    </div>
                    <p className="text-slate-300 text-[11px] mt-0.5 leading-snug">{rec.action}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400 text-[11px]">
              Urgency: <strong className="text-amber-300">{currentCrossDomainRisk.urgency}</strong>
            </span>
            <button
              onClick={() => onNavigate('cross-domain')}
              className="text-teal-400 hover:text-teal-300 font-bold flex items-center gap-1"
            >
              Full Scenario Simulator <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Village Risk Map Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              Village Cluster Risk Map (Assam Region)
            </h3>
            <p className="text-xs text-slate-500">
              Interactive telemetry markers across Morigaon, Kamrup, and Nagaon agricultural blocks.
            </p>
          </div>
          <span className="text-xs text-slate-500">Click any marker to inspect cluster profile</span>
        </div>
        <VillageMap onSelectVillage={() => {}} />
      </div>

      {/* Bottom Section: Priority Alerts & Featured High-Risk Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Priority Alerts List (7 Columns) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-600" />
                Priority Alerts Requiring Immediate Action
              </h3>
              <p className="text-xs text-slate-500">
                Coordinated warnings dispatched to ASHA workers and Farmer WhatsApp groups.
              </p>
            </div>
            <button
              onClick={() => onNavigate('alerts')}
              className="text-xs font-bold text-teal-700 hover:underline"
            >
              View All ({alerts.length})
            </button>
          </div>

          <div className="space-y-2.5">
            {priorityAlerts.slice(0, 3).map((alert) => (
              <AlertCard
                key={alert.id}
                alert={alert}
                onAcknowledge={(id) => updateAlertStatus(id, 'Acknowledged')}
                onResolve={(id) => updateAlertStatus(id, 'Resolved')}
              />
            ))}
          </div>
        </div>

        {/* Featured High-Risk Profile / Demo Candidate (5 Columns) */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] uppercase font-bold text-rose-600 tracking-wider">
                  Featured Case (Demo Scenario)
                </span>
                <h3 className="text-base font-bold text-slate-900">Ramesh Das (Borigaon)</h3>
              </div>
              <RiskBadge level="HIGH" score={79} />
            </div>

            <div className="mt-3.5 space-y-2.5 text-xs text-slate-700">
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1.5">
                <div className="font-bold text-amber-950 flex items-center gap-1.5">
                  <ThermometerSun className="w-4 h-4 text-amber-700" />
                  Dual Vulnerability Detected:
                </div>
                <p className="text-amber-900 text-[11px] leading-relaxed">
                  Working 6 hours in 39°C sun during Paddy flowering stage. Reports severe dizziness and headache following recent pesticide spraying.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500">AgriStack ID:</span>
                  <div className="font-bold font-mono text-slate-800">AGR-AS-2048</div>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500">ABHA Health ID:</span>
                  <div className="font-bold font-mono text-slate-800">91-4820-1928</div>
                </div>
              </div>

              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-600 font-medium">Heat Stress Index:</span>
                  <span className="font-mono font-bold text-orange-700">82 / 100 (HIGH)</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-600 font-medium">Paddy Disease Risk:</span>
                  <span className="font-mono font-bold text-emerald-700">71 / 100 (HIGH)</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-600 font-medium">Health Worker Screening:</span>
                  <span className="font-mono font-bold text-rose-700">76 / 100 (HIGH)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={() => {
                setSelectedFarmerId('farmer-101');
                onNavigate('farmer-detail');
              }}
              className="w-full py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <span>Inspect Profile & Run Risk Assessment</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
