import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/common/PageHeader';
import { RiskGauge } from '../components/common/RiskGauge';
import { RiskBadge } from '../components/common/RiskBadge';
import { AudioListenButton } from '../components/common/AudioListenButton';
import { calculateHealthRisk } from '../engines/riskEngine';
import {
  Activity,
  ThermometerSun,
  FlaskConical,
  HeartPulse,
  Droplets,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export const HealthRiskEnginePage: React.FC = () => {
  const { selectedVillage } = useApp();

  const [inputs, setInputs] = useState({
    temperature: 39,
    humidity: 78,
    outdoorWorkHours: 6,
    waterIntakeLiters: 1.5,
    dizziness: true,
    fatigue: true,
    headache: true,
    nausea: true,
    breathingDifficulty: false,
    muscleCramps: true,
    pesticideExposure: true,
    bodyTemperature: 38.2,
  });

  const result = calculateHealthRisk(inputs);

  const spokenReport = `Health Risk Evaluation: Overall health risk is ${result.overallHealthScore} out of 100, category ${result.riskCategory}. Heat stress score is ${result.heatStressScore} and pesticide exposure risk is ${result.pesticideRiskScore}. Top contributing factors: ${result.topFactors.join('. ')}. Recommended immediate actions: ${result.recommendations.join('. ')}.`;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Predictive Health Risk Engine"
        subtitle="Deterministic occupational heat strain and chemical toxicity scoring algorithm (0–100)."
        badge="Mathematical Core"
      >
        <AudioListenButton textToRead={spokenReport} label="Listen to Clinical Report" variant="secondary" />
      </PageHeader>

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Input Matrix (7 Columns) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ThermometerSun className="w-4 h-4 text-orange-600" />
              Dynamic Clinical & Environmental Inputs
            </h3>
            <button
              onClick={() =>
                setInputs({
                  temperature: 39,
                  humidity: 78,
                  outdoorWorkHours: 6,
                  waterIntakeLiters: 1.5,
                  dizziness: true,
                  fatigue: true,
                  headache: true,
                  nausea: true,
                  breathingDifficulty: false,
                  muscleCramps: true,
                  pesticideExposure: true,
                  bodyTemperature: 38.2,
                })
              }
              className="text-xs font-bold text-teal-700 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Reset to Demo Case (Ramesh Das)
            </button>
          </div>

          {/* Environmental & Exposure Sliders */}
          <div className="space-y-4 text-xs">
            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <span>Ambient Air Temperature (°C)</span>
                <span className="font-mono font-bold text-orange-600">{inputs.temperature}°C</span>
              </div>
              <input
                type="range"
                min="24"
                max="46"
                step="0.5"
                value={inputs.temperature}
                onChange={(e) => setInputs({ ...inputs, temperature: Number(e.target.value) })}
                className="w-full accent-orange-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>24°C (Cool)</span>
                <span>32°C (Moderate)</span>
                <span>38°C+ (Extreme Danger)</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <span>Relative Humidity (% RH)</span>
                <span className="font-mono font-bold text-sky-600">{inputs.humidity}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="95"
                value={inputs.humidity}
                onChange={(e) => setInputs({ ...inputs, humidity: Number(e.target.value) })}
                className="w-full accent-sky-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>30% (Dry)</span>
                <span>65% (Typical)</span>
                <span>80%+ (Impedes Evaporative Cooling)</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <span>Daily Outdoor Field Exposure (Hours)</span>
                <span className="font-mono font-bold text-slate-800">{inputs.outdoorWorkHours} Hours</span>
              </div>
              <input
                type="range"
                min="1"
                max="12"
                value={inputs.outdoorWorkHours}
                onChange={(e) => setInputs({ ...inputs, outdoorWorkHours: Number(e.target.value) })}
                className="w-full accent-slate-800 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <span>Daily Water Intake (Liters)</span>
                <span className="font-mono font-bold text-teal-600">{inputs.waterIntakeLiters} Liters</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="6.0"
                step="0.5"
                value={inputs.waterIntakeLiters}
                onChange={(e) => setInputs({ ...inputs, waterIntakeLiters: Number(e.target.value) })}
                className="w-full accent-teal-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Symptoms Matrix */}
          <div className="pt-3 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
              Reported Symptoms & Toxicity Markers
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inputs.dizziness}
                  onChange={(e) => setInputs({ ...inputs, dizziness: e.target.checked })}
                />
                <span className="font-medium">Dizziness (+8 pts)</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inputs.fatigue}
                  onChange={(e) => setInputs({ ...inputs, fatigue: e.target.checked })}
                />
                <span className="font-medium">Fatigue (+6 pts)</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inputs.headache}
                  onChange={(e) => setInputs({ ...inputs, headache: e.target.checked })}
                />
                <span className="font-medium">Headache (+6 pts)</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inputs.nausea}
                  onChange={(e) => setInputs({ ...inputs, nausea: e.target.checked })}
                />
                <span className="font-medium">Nausea (+8 pts)</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inputs.muscleCramps}
                  onChange={(e) => setInputs({ ...inputs, muscleCramps: e.target.checked })}
                />
                <span className="font-medium">Cramps (+6 pts)</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-amber-50 border border-amber-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inputs.pesticideExposure}
                  onChange={(e) => setInputs({ ...inputs, pesticideExposure: e.target.checked })}
                />
                <span className="font-bold text-amber-900">Pesticide Spray (+45 pts)</span>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Calculated Risk Output & Reasoning (5 Columns) */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Activity className="w-4 h-4 text-teal-600" />
                Deterministic Output
              </h3>
              <RiskBadge level={result.riskCategory} score={result.overallHealthScore} />
            </div>

            {/* Circular Gauge */}
            <div className="flex justify-center py-2">
              <RiskGauge score={result.overallHealthScore} label="Overall Health Score" size={145} />
            </div>

            {/* Sub-scores */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-xl">
                <div className="text-[10px] uppercase font-bold text-orange-800">Heat Stress Risk</div>
                <div className="text-xl font-extrabold font-mono text-orange-950 mt-0.5">
                  {result.heatStressScore} / 100
                </div>
              </div>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
                <div className="text-[10px] uppercase font-bold text-amber-800">Pesticide Toxicity</div>
                <div className="text-xl font-extrabold font-mono text-amber-950 mt-0.5">
                  {result.pesticideRiskScore} / 100
                </div>
              </div>
            </div>

            {/* Contributing Factors */}
            <div className="mt-3.5 space-y-1.5 text-xs">
              <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px] block">
                Algorithm Contributing Factors:
              </span>
              <ul className="space-y-1">
                {result.topFactors.map((f, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-slate-600 text-[11px]">
                    <span className="text-rose-500 font-bold">•</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action Directives */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <span className="text-[10px] uppercase font-bold text-teal-800 tracking-wider block">
              Clinical & Field Directives:
            </span>
            <div className="space-y-1.5">
              {result.recommendations.map((rec, i) => (
                <div
                  key={i}
                  className="p-2 rounded-lg bg-teal-50/70 border border-teal-200 text-xs text-teal-950 flex items-start gap-2"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 shrink-0 mt-0.5" />
                  <span className="leading-snug">{rec}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
