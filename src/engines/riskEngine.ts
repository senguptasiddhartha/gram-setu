import { RiskLevel, CrossDomainRiskAssessment } from '../types';

export interface HealthRiskInput {
  temperature: number; // °C
  humidity: number; // %
  outdoorWorkHours: number; // hours
  waterIntakeLiters?: number;
  dizziness: boolean;
  fatigue: boolean;
  headache: boolean;
  nausea: boolean;
  breathingDifficulty?: boolean;
  muscleCramps?: boolean;
  skinRash?: boolean;
  pesticideExposure: boolean;
  bodyTemperature?: number;
  age?: number;
}

export interface HealthRiskOutput {
  heatStressScore: number;
  pesticideRiskScore: number;
  overallHealthScore: number;
  riskCategory: RiskLevel;
  topFactors: string[];
  recommendations: string[];
  urgency: string;
}

export interface CropRiskInput {
  crop: string;
  cropStage: string;
  temperature: number;
  humidity: number;
  rainfallMm: number;
  soilMoisture: 'Low' | 'Medium' | 'High' | 'Waterlogged';
  recentPesticideUse: boolean;
  observedSymptoms?: string[];
}

export interface CropRiskOutput {
  diseaseRiskScore: number;
  weatherRiskScore: number;
  pestRiskScore: number;
  overallCropRiskScore: number;
  riskCategory: RiskLevel;
  reasoning: string[];
  advisories: string[];
}

export function calculateRiskCategory(score: number): RiskLevel {
  if (score >= 80) return 'CRITICAL';
  if (score >= 60) return 'HIGH';
  if (score >= 30) return 'MODERATE';
  return 'LOW';
}

/**
 * Deterministic Health Risk Engine
 */
export function calculateHealthRisk(input: HealthRiskInput): HealthRiskOutput {
  const {
    temperature,
    humidity,
    outdoorWorkHours,
    waterIntakeLiters = 2.0,
    dizziness,
    fatigue,
    headache,
    nausea,
    breathingDifficulty = false,
    muscleCramps = false,
    skinRash = false,
    pesticideExposure,
    bodyTemperature = 37.0,
  } = input;

  const topFactors: string[] = [];
  const recommendations: string[] = [];

  // --- 1. Heat Stress Calculation ---
  let heatBase = 15;

  // Temperature contribution
  if (temperature > 38) {
    heatBase += 35;
    topFactors.push(`Critical ambient temperature: ${temperature}°C (>38°C)`);
  } else if (temperature >= 35) {
    heatBase += 25;
    topFactors.push(`High ambient temperature: ${temperature}°C (35–38°C)`);
  } else if (temperature >= 32) {
    heatBase += 15;
    topFactors.push(`Moderate ambient temperature: ${temperature}°C (32–35°C)`);
  } else {
    heatBase += 5;
  }

  // Humidity heat index amplifier
  if (humidity >= 75) {
    heatBase += 15;
    topFactors.push(`High relative humidity: ${humidity}% limiting sweat evaporation`);
  } else if (humidity >= 60) {
    heatBase += 8;
  }

  // Outdoor Work duration
  if (outdoorWorkHours > 6) {
    heatBase += 25;
    topFactors.push(`Prolonged outdoor exposure: ${outdoorWorkHours} hours/day (>6h)`);
  } else if (outdoorWorkHours >= 4) {
    heatBase += 18;
    topFactors.push(`Moderate outdoor exposure: ${outdoorWorkHours} hours/day`);
  } else if (outdoorWorkHours >= 2) {
    heatBase += 10;
  } else {
    heatBase += 4;
  }

  // Water intake penalty
  if (waterIntakeLiters < 1.5 && outdoorWorkHours >= 4) {
    heatBase += 10;
    topFactors.push(`Sub-optimal hydration (${waterIntakeLiters}L intake under heat)`);
  }

  // Symptom escalation
  let symptomPoints = 0;
  if (dizziness) {
    symptomPoints += 8;
    topFactors.push('Reported dizziness / lightheadedness');
  }
  if (fatigue) {
    symptomPoints += 6;
    topFactors.push('Acute physical fatigue');
  }
  if (headache) {
    symptomPoints += 6;
    topFactors.push('Heat-induced headache');
  }
  if (nausea) {
    symptomPoints += 8;
    topFactors.push('Nausea indicating heat exhaustion');
  }
  if (muscleCramps) {
    symptomPoints += 6;
    topFactors.push('Electrolyte depletion cramps');
  }
  if (bodyTemperature >= 38.5) {
    symptomPoints += 12;
    topFactors.push(`Elevated core temperature: ${bodyTemperature}°C`);
  }

  const heatStressScore = Math.min(100, Math.max(0, Math.round(heatBase + symptomPoints)));

  // --- 2. Pesticide Exposure Risk ---
  let pesticideScore = 10;
  if (pesticideExposure) {
    pesticideScore += 45;
    topFactors.push('Active or recent occupational pesticide exposure');
    if (dizziness || nausea || breathingDifficulty || skinRash) {
      pesticideScore += 25;
      topFactors.push('Clinical toxicity markers present (nausea/dizziness/skin rash)');
    }
    if (breathingDifficulty) {
      pesticideScore += 15;
      topFactors.push('Respiratory distress following chemical application');
    }
  } else {
    if (skinRash || nausea) {
      pesticideScore += 10;
    }
  }
  const pesticideRiskScore = Math.min(100, Math.max(0, Math.round(pesticideScore)));

  // --- 3. Overall Health Score ---
  // Weighted combination
  const overallHealthScore = Math.min(
    100,
    Math.round(heatStressScore * 0.65 + pesticideRiskScore * 0.35)
  );
  const riskCategory = calculateRiskCategory(overallHealthScore);

  // Recommendations
  if (heatStressScore >= 60) {
    recommendations.push('Mandate rescheduling of heavy outdoor agricultural field work between 11:30 AM and 3:30 PM.');
    recommendations.push('Enforce 15-minute shaded rest breaks every 45 minutes with oral rehydration solution (ORS).');
    recommendations.push('Deploy community health worker (ASHA/ANM) for on-site vitals check.');
  } else if (heatStressScore >= 30) {
    recommendations.push('Promote increased water and lemon/salt hydration (minimum 3.5L/day).');
    recommendations.push('Encourage wearing wide-brim hats, cotton clothing, and using umbrella shades during field work.');
  }

  if (pesticideRiskScore >= 50) {
    recommendations.push('Immediately wash exposed skin/eyes with clean running water and change contaminated farm attire.');
    recommendations.push('Halt further pesticide spraying without full certified PPE (respirator mask, rubber gloves, goggles).');
    recommendations.push('Refer to nearest Primary Health Centre (PHC) if dizziness, vomiting, or breathing issues persist.');
  }

  if (recommendations.length === 0) {
    recommendations.push('Routine preventive monitoring. Maintain standard hydration during sunny hours.');
  }

  return {
    heatStressScore,
    pesticideRiskScore,
    overallHealthScore,
    riskCategory,
    topFactors,
    recommendations,
    urgency: overallHealthScore >= 80 ? 'Immediate Medical Attention' : overallHealthScore >= 60 ? 'Priority Health Check' : 'Standard Routine',
  };
}

/**
 * Deterministic Agriculture / Crop Risk Engine
 */
export function calculateCropRisk(input: CropRiskInput): CropRiskOutput {
  const {
    crop,
    cropStage,
    temperature,
    humidity,
    rainfallMm,
    soilMoisture,
    recentPesticideUse,
    observedSymptoms = [],
  } = input;

  const reasoning: string[] = [];
  const advisories: string[] = [];

  let diseaseScore = 15;
  let weatherScore = 15;
  let pestScore = 15;

  const normalizedCrop = crop.toLowerCase();

  // 1. Crop-specific disease models
  if (normalizedCrop.includes('paddy') || normalizedCrop.includes('rice')) {
    // High humidity + rainfall + warm temperature = Blast / Sheath Blight / Bacterial Leaf Blight
    if (humidity >= 80 && rainfallMm >= 15) {
      diseaseScore += 45;
      reasoning.push(`High relative humidity (${humidity}%) & rainfall (${rainfallMm}mm) create ideal microclimate for fungal Blast and Sheath Blight.`);
    } else if (humidity >= 70) {
      diseaseScore += 25;
      reasoning.push(`Elevated humidity (${humidity}%) elevates fungal spore germination risk in paddy canopies.`);
    }

    if (cropStage.toLowerCase().includes('flower') || cropStage.toLowerCase().includes('tillering')) {
      diseaseScore += 15;
      reasoning.push(`Critical phenological stage (${cropStage}): paddy is highly vulnerable to panicle blast.`);
    }

    if (soilMoisture === 'Waterlogged') {
      diseaseScore += 12;
      reasoning.push('Stagnant waterlogging accelerates fungal root rot and bacterial multiplication.');
    }

    if (temperature >= 37) {
      weatherScore += 35;
      reasoning.push(`High heat (${temperature}°C) during flowering induces spikelet sterility.`);
    }
  } else if (normalizedCrop.includes('vegetable') || normalizedCrop.includes('tomato') || normalizedCrop.includes('potato') || normalizedCrop.includes('chilli')) {
    if (humidity >= 75 && temperature >= 28) {
      diseaseScore += 40;
      pestScore += 30;
      reasoning.push(`Warm-humid conditions (${temperature}°C, ${humidity}% RH) accelerate Whitefly, Thrips, and Downy Mildew outbreaks.`);
    }
    if (rainfallMm > 40) {
      diseaseScore += 20;
      reasoning.push('Heavy downpour risk causing fruit rot and soil damping-off.');
    }
  } else if (normalizedCrop.includes('mustard') || normalizedCrop.includes('oilseed')) {
    if (humidity > 80 && temperature < 20) {
      diseaseScore += 40;
      reasoning.push('Cool, foggy humid conditions trigger severe Alternaria Blight and White Rust in mustard.');
    }
    if (temperature > 32) {
      weatherScore += 30;
      reasoning.push('Unexpected heat wave during pod filling forces premature drying and reduces oil content.');
    }
  } else {
    // Generic crop rule
    if (humidity > 80) diseaseScore += 30;
    if (rainfallMm > 50) diseaseScore += 20;
    if (temperature > 38) weatherScore += 35;
  }

  // Symptom additions
  if (observedSymptoms.length > 0) {
    diseaseScore += observedSymptoms.length * 10;
    reasoning.push(`Visible field symptoms recorded: ${observedSymptoms.join(', ')}.`);
  }

  // Soil moisture weather risk
  if (soilMoisture === 'Low' && rainfallMm < 5 && temperature > 34) {
    weatherScore += 35;
    reasoning.push('Low soil moisture combined with high evapotranspiration indicates acute drought stress.');
  }

  // Bound scores
  const diseaseRiskScore = Math.min(100, Math.max(0, Math.round(diseaseScore)));
  const weatherRiskScore = Math.min(100, Math.max(0, Math.round(weatherScore)));
  const pestRiskScore = Math.min(100, Math.max(0, Math.round(pestScore)));

  const overallCropRiskScore = Math.min(
    100,
    Math.round(diseaseRiskScore * 0.5 + weatherRiskScore * 0.35 + pestRiskScore * 0.15)
  );

  const riskCategory = calculateRiskCategory(overallCropRiskScore);

  // Formulate Advisories
  if (diseaseRiskScore >= 60) {
    advisories.push('Inspect lower canopy leaves and leaf sheaths daily for water-soaked diamond-shaped lesions or fungal mycelium.');
    advisories.push('Ensure immediate field drainage channels are cleared to prevent prolonged standing water film on foliage.');
    advisories.push('Consult local Krishi Vigyan Kendra (KVK) / Block Agricultural Officer before chemical fungicide application.');
  } else if (diseaseRiskScore >= 35) {
    advisories.push('Practice moderate spacing and avoid excessive late nitrogen fertilizer application that promotes lush fungal-prone tissue.');
  }

  if (weatherRiskScore >= 55) {
    if (soilMoisture === 'Low') {
      advisories.push('Provide light evening irrigation to maintain root-zone moisture and reduce canopy temperature.');
    } else if (temperature >= 36) {
      advisories.push('Apply straw mulching to conserve soil moisture and moderate soil surface heating.');
    }
  }

  if (advisories.length === 0) {
    advisories.push('Crop conditions are currently stable. Continue routine intercultural operations.');
  }

  return {
    diseaseRiskScore,
    weatherRiskScore,
    pestRiskScore,
    overallCropRiskScore,
    riskCategory,
    reasoning,
    advisories,
  };
}

/**
 * Cross-Domain Risk Engine (The core differentiator connecting Agriculture + Health + Weather)
 */
export function calculateCrossDomainRisk(params: {
  temperature: number;
  humidity: number;
  rainfallMm: number;
  crop: string;
  outdoorWorkHours: number;
  pesticideExposure: boolean;
  reportedSymptoms: string[];
  exposedWorkersCount?: number;
}): CrossDomainRiskAssessment {
  const {
    temperature,
    humidity,
    rainfallMm,
    crop,
    outdoorWorkHours,
    pesticideExposure,
    reportedSymptoms,
    exposedWorkersCount = 42,
  } = params;

  // Compute individual domain components
  const healthResult = calculateHealthRisk({
    temperature,
    humidity,
    outdoorWorkHours,
    dizziness: reportedSymptoms.some(s => s.toLowerCase().includes('dizz')),
    fatigue: reportedSymptoms.some(s => s.toLowerCase().includes('fatig')),
    headache: reportedSymptoms.some(s => s.toLowerCase().includes('head')),
    nausea: reportedSymptoms.some(s => s.toLowerCase().includes('naus')),
    breathingDifficulty: reportedSymptoms.some(s => s.toLowerCase().includes('breath')),
    pesticideExposure,
  });

  const cropResult = calculateCropRisk({
    crop,
    cropStage: 'Flowering / Active Growth',
    temperature,
    humidity,
    rainfallMm,
    soilMoisture: rainfallMm > 30 ? 'Waterlogged' : rainfallMm > 10 ? 'Medium' : 'Low',
    recentPesticideUse: pesticideExposure,
    observedSymptoms: [],
  });

  const heatRisk = healthResult.heatStressScore;
  const healthRisk = healthResult.overallHealthScore;
  const cropRisk = cropResult.overallCropRiskScore;
  
  // Environmental index based on ambient extremes
  let environmentalRisk = 25;
  if (temperature > 37) environmentalRisk += 35;
  else if (temperature > 33) environmentalRisk += 20;
  if (humidity > 75) environmentalRisk += 20;
  if (rainfallMm > 50) environmentalRisk += 20;
  environmentalRisk = Math.min(100, environmentalRisk);

  // Integrated Community Risk Formula (Cross-Domain synthesis)
  // Combines human exposure vulnerabilities with agricultural crop risks
  const communityRiskScore = Math.min(
    100,
    Math.round(heatRisk * 0.35 + cropRisk * 0.30 + healthRisk * 0.25 + environmentalRisk * 0.10)
  );

  const riskCategory = calculateRiskCategory(communityRiskScore);

  // Formulate "Why this matters" narrative
  let whyThisMatters = '';
  if (heatRisk >= 70 && cropRisk >= 65) {
    whyThisMatters = `Extreme heat (${temperature}°C) with high humidity (${humidity}%) creates an acute dual crisis: it causes severe occupational heat-stress & dehydration among ${exposedWorkersCount} agricultural workers while simultaneously driving microclimate humidity that accelerates fungal disease in ${crop} fields.`;
  } else if (pesticideExposure && heatRisk >= 60) {
    whyThisMatters = `Elevated heat exposure accelerates skin absorption and respiratory inhalation of applied agricultural chemicals, magnifying toxicity risks for field workers while high temperatures degrade chemical efficacy.`;
  } else if (cropRisk >= 65) {
    whyThisMatters = `Microclimatic conditions with ${humidity}% humidity and ${rainfallMm}mm rainfall are significantly increasing disease propagation risks across regional ${crop} cultivation.`;
  } else {
    whyThisMatters = `Baseline rural conditions are monitored across weather, occupational exposure, and crop health parameters with no acute compounding risks.`;
  }

  // Cross-Domain synchronized recommendations
  const recommendations = [
    {
      id: 1,
      title: 'Reschedule Outdoor Agricultural Work',
      domain: 'Cross-Domain' as const,
      action: `Shift field labor hours to morning (6:00 AM – 10:30 AM) and late afternoon (4:00 PM – 6:30 PM) to avoid peak solar irradiance and 38°C+ thermal stress.`,
      priority: heatRisk >= 60 ? 'HIGH' as const : 'MODERATE' as const,
    },
    {
      id: 2,
      title: 'Deploy ASHA/ANM Mobile Health Screening',
      domain: 'Health' as const,
      action: `Prioritize rapid triage and electrolytic hydration support for ${exposedWorkersCount} exposed agricultural laborers reporting dizziness or fatigue.`,
      priority: healthRisk >= 60 ? 'HIGH' as const : 'MODERATE' as const,
    },
    {
      id: 3,
      title: `Intensive ${crop} Disease Surveillance`,
      domain: 'Agriculture' as const,
      action: `Scout field corners for early fungal blast/blight symptoms. Clear drainage channels to prevent stagnant humid canopies.`,
      priority: cropRisk >= 60 ? 'HIGH' as const : 'MODERATE' as const,
    },
    {
      id: 4,
      title: 'Hydration Stations & Shade Shelters',
      domain: 'Health' as const,
      action: `Establish temporary shaded resting canopies with clean drinking water and ORS packets near farm cluster perimeters.`,
      priority: heatRisk >= 60 ? 'HIGH' as const : 'LOW' as const,
    },
    {
      id: 5,
      title: 'Notify Agricultural Extension Staff (KVK / Gram Sevak)',
      domain: 'Agriculture' as const,
      action: `Transmit automated cluster advisory to regional Block Agriculture Officers to prepare bio-fungicide distribution if rainfall persists.`,
      priority: communityRiskScore >= 70 ? 'HIGH' as const : 'MODERATE' as const,
    },
  ];

  const topFactors = [
    `Extreme Ambient Heat (${temperature}°C) & ${humidity}% Relative Humidity`,
    `${outdoorWorkHours}h Daily Field Exposure for Agricultural Workers`,
    `${crop} Disease Index at ${cropRisk}% Risk under current microclimate`,
    reportedSymptoms.length > 0 ? `Reported Worker Symptoms: ${reportedSymptoms.join(', ')}` : 'No acute worker symptoms reported',
    pesticideExposure ? 'Recent chemical pesticide application in active zones' : 'No active chemical pesticide alert',
  ];

  return {
    communityRiskScore,
    riskCategory,
    heatRisk,
    cropRisk,
    healthRisk,
    environmentalRisk,
    whyThisMatters,
    topFactors,
    recommendations,
    affectedPopulationEstimate: exposedWorkersCount,
    urgency: communityRiskScore >= 80 ? 'Immediate (0-24h)' : communityRiskScore >= 60 ? 'High (24-48h)' : 'Moderate (3-5 days)',
  };
}

/**
 * Standard unified assessment generator
 */
export function generateRuralRiskAssessment(params: {
  farmerName: string;
  village: string;
  crop: string;
  temperature: number;
  humidity: number;
  outdoorHours: number;
  symptoms: string[];
  pesticideExposure: boolean;
}) {
  const health = calculateHealthRisk({
    temperature: params.temperature,
    humidity: params.humidity,
    outdoorWorkHours: params.outdoorHours,
    dizziness: params.symptoms.includes('Dizziness'),
    fatigue: params.symptoms.includes('Fatigue'),
    headache: params.symptoms.includes('Headache'),
    nausea: params.symptoms.includes('Nausea'),
    pesticideExposure: params.pesticideExposure,
  });

  const crop = calculateCropRisk({
    crop: params.crop,
    cropStage: 'Flowering',
    temperature: params.temperature,
    humidity: params.humidity,
    rainfallMm: 12,
    soilMoisture: 'Medium',
    recentPesticideUse: params.pesticideExposure,
  });

  const crossDomain = calculateCrossDomainRisk({
    temperature: params.temperature,
    humidity: params.humidity,
    rainfallMm: 12,
    crop: params.crop,
    outdoorWorkHours: params.outdoorHours,
    pesticideExposure: params.pesticideExposure,
    reportedSymptoms: params.symptoms,
  });

  return {
    farmerName: params.farmerName,
    village: params.village,
    timestamp: new Date().toISOString(),
    healthRisk: health,
    cropRisk: crop,
    crossDomain,
    overallScore: crossDomain.communityRiskScore,
    riskCategory: crossDomain.riskCategory,
  };
}
