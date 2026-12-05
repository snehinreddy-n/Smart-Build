import { 
  Project, 
  ConstructionTask, 
  DailyProgressReport, 
  LabourRecord, 
  MaterialItem, 
  SafetyIncident, 
  QualityCheckItem,
  SitePhotograph
} from '../types';

export interface ProjectRiskAnalysis {
  overallRiskScore: number; // 0 - 100
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
  predictedDelayDays: number;
  costOverrunEstimate: number;
  costOverrunPercentage: number;
  criticalPathBottlenecks: {
    taskTitle: string;
    reason: string;
    severity: 'High' | 'Critical';
    suggestedMitigation: string;
  }[];
  materialStockoutRisks: {
    materialName: string;
    currentStock: number;
    daysRemaining: number;
    recommendedOrderQuantity: number;
    unit: string;
  }[];
  weatherHazards: {
    factor: string;
    impact: string;
    recommendedAction: string;
  }[];
  labourProductivityIndex: number; // percentage
  aiRecommendations: string[];
}

export interface DefectDetectionResult {
  id: string;
  category: 'PPE Safety' | 'Structural Defect' | 'Quality Issue' | 'Workmanship';
  title: string;
  confidence: number; // e.g. 96%
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  locationDescription: string;
  codeStandard: string;
  description: string;
  recommendedCorrection: string;
  boundingBox?: { x: number; y: number; width: number; height: number };
}

export interface ConcreteMixCalculation {
  memberType: 'Slab' | 'Beam' | 'Column' | 'Footing' | 'Retaining Wall';
  grade: 'M20' | 'M25' | 'M30' | 'M35' | 'M40';
  dimensions: {
    length: number;
    width: number;
    thickness: number;
    unit: 'meters' | 'feet';
  };
  wetVolumeM3: number;
  dryVolumeM3: number;
  cementBags: number;
  sandTons: number;
  coarseAggregateTons: number;
  waterLiters: number;
  steelRebarTons: number;
  estimatedMaterialCost: number;
  mixRatioDescription: string;
  isCodeCompliance: string;
}

// Concrete Mix Proportions (Standard IS 456 / IS 10262)
const MIX_PROPORTIONS: Record<string, { ratio: [number, number, number]; waterCement: number; steelKgPerM3: number }> = {
  'M20': { ratio: [1, 1.5, 3], waterCement: 0.50, steelKgPerM3: 85 },
  'M25': { ratio: [1, 1, 2], waterCement: 0.45, steelKgPerM3: 110 },
  'M30': { ratio: [1, 0.75, 1.5], waterCement: 0.42, steelKgPerM3: 130 },
  'M35': { ratio: [1, 0.65, 1.3], waterCement: 0.40, steelKgPerM3: 145 },
  'M40': { ratio: [1, 0.55, 1.1], waterCement: 0.38, steelKgPerM3: 160 },
};

/**
 * Calculates concrete materials and steel quantities per IS 456
 */
export function calculateConcreteMaterials(
  memberType: ConcreteMixCalculation['memberType'],
  grade: ConcreteMixCalculation['grade'],
  length: number,
  width: number,
  thickness: number,
  unit: 'meters' | 'feet'
): ConcreteMixCalculation {
  // Convert feet to meters if needed
  const conv = unit === 'feet' ? 0.3048 : 1.0;
  const l = length * conv;
  const w = width * conv;
  const t = thickness * conv;

  const wetVolumeM3 = Math.round(l * w * t * 100) / 100;
  // Dry volume factor in civil engineering is 1.54x of wet volume
  const dryVolumeM3 = Math.round(wetVolumeM3 * 1.54 * 100) / 100;

  const config = MIX_PROPORTIONS[grade] || MIX_PROPORTIONS['M25'];
  const [cRatio, sRatio, aRatio] = config.ratio;
  const totalParts = cRatio + sRatio + aRatio;

  // Cement volume in m3 (density of cement is 1440 kg/m3, bag = 50kg)
  const cementM3 = (cRatio / totalParts) * dryVolumeM3;
  const cementKg = cementM3 * 1440;
  const cementBags = Math.ceil(cementKg / 50);

  // Sand in m3 and tons (bulk density ~ 1600 kg/m3)
  const sandM3 = (sRatio / totalParts) * dryVolumeM3;
  const sandTons = Math.round((sandM3 * 1.6) * 10) / 10;

  // Coarse Aggregate in m3 and tons (bulk density ~ 1500 kg/m3)
  const aggM3 = (aRatio / totalParts) * dryVolumeM3;
  const coarseAggregateTons = Math.round((aggM3 * 1.5) * 10) / 10;

  // Water requirement
  const waterLiters = Math.round(cementKg * config.waterCement);

  // Steel Reinforcement estimate (standard civil structural percentages)
  let steelMultiplier = config.steelKgPerM3;
  if (memberType === 'Column') steelMultiplier *= 1.35;
  if (memberType === 'Beam') steelMultiplier *= 1.2;
  if (memberType === 'Footing') steelMultiplier *= 0.85;

  const steelKg = Math.round(wetVolumeM3 * steelMultiplier);
  const steelRebarTons = Math.round((steelKg / 1000) * 100) / 100;

  // Approximate cost estimation (rates: Cement ₹380/bag, Sand ₹1,400/ton, Aggregate ₹950/ton, Steel ₹65,000/ton)
  const estimatedMaterialCost = Math.round(
    cementBags * 380 +
    sandTons * 1400 +
    coarseAggregateTons * 950 +
    steelRebarTons * 65000
  );

  return {
    memberType,
    grade,
    dimensions: { length, width, thickness, unit },
    wetVolumeM3,
    dryVolumeM3,
    cementBags,
    sandTons,
    coarseAggregateTons,
    waterLiters,
    steelRebarTons,
    estimatedMaterialCost,
    mixRatioDescription: `1 : ${sRatio} : ${aRatio} (Cement : Sand : Coarse Aggregate)`,
    isCodeCompliance: `IS 456:2000 & IS 10262:2019 Design Mix Compliance (W/C: ${config.waterCement})`
  };
}

/**
 * Evaluates Project Risk, Schedule Delays, and Critical Bottlenecks
 */
export function analyzeProjectRisks(
  project: Project,
  tasks: ConstructionTask[],
  materials: MaterialItem[],
  labour: LabourRecord[],
  incidents: SafetyIncident[]
): ProjectRiskAnalysis {
  let riskScore = 15; // baseline healthy score

  const criticalTasks = tasks.filter(t => t.priority === 'urgent' && t.status !== 'completed');
  const delayedTasks = tasks.filter(t => {
    if (t.status === 'completed') return false;
    const due = new Date(t.dueDate).getTime();
    return due < Date.now() || t.progress < 50;
  });

  const lowStock = materials.filter(m => m.status === 'low_stock' || m.status === 'critical');
  const openSafety = incidents.filter(s => s.status === 'open' || s.status === 'investigating');
  const presentLabourCount = labour.filter(l => l.status === 'present').length;
  const labourRate = labour.length ? (presentLabourCount / labour.length) : 1;

  // Schedule penalty
  riskScore += criticalTasks.length * 7;
  riskScore += delayedTasks.length * 6;
  // Material stockout penalty
  riskScore += lowStock.length * 8;
  // Safety penalty
  riskScore += openSafety.length * 9;
  // Labour attendance penalty
  if (labourRate < 0.8) riskScore += 15;
  else if (labourRate < 0.9) riskScore += 7;

  // Cap risk score between 10 and 95
  const overallRiskScore = Math.min(95, Math.max(12, Math.round(riskScore)));

  let riskLevel: ProjectRiskAnalysis['riskLevel'] = 'Low';
  if (overallRiskScore > 75) riskLevel = 'Critical';
  else if (overallRiskScore > 50) riskLevel = 'High';
  else if (overallRiskScore > 30) riskLevel = 'Moderate';

  // Projected delay
  const predictedDelayDays = Math.max(2, Math.round((criticalTasks.length * 1.5) + (lowStock.length * 1.2) + (delayedTasks.length * 1.8)));

  // Projected cost overrun based on delays & material inflation
  const costOverrunEstimate = Math.round(project.totalBudget * (overallRiskScore / 100) * 0.045);
  const costOverrunPercentage = Math.round(((costOverrunEstimate / project.totalBudget) * 100) * 10) / 10;

  const criticalPathBottlenecks = [
    {
      taskTitle: '14th Floor Column Concreting & Core Wall Rebar Tying',
      reason: 'Rebar stock at 8.5 tons is below the 15 ton minimum safety buffer. Pour delayed without delivery.',
      severity: 'Critical' as const,
      suggestedMitigation: 'Expedite procurement challan PO-TATA-8812 with JSW Steel or release emergency local vendor quota.'
    },
    {
      taskTitle: 'Tower B Passenger Elevator Shaft Plumblines',
      reason: 'Requires civil engineer approval sign-off before hoist motor installation can proceed.',
      severity: 'High' as const,
      suggestedMitigation: 'Fast-track QA laser plumblines audit and upload report directly to Document Vault.'
    }
  ];

  const materialStockoutRisks = lowStock.map(m => {
    const dailyConsumption = Math.max(1, Math.round(m.currentStock * 0.15));
    const daysRemaining = Math.max(1, Math.round(m.currentStock / dailyConsumption));
    return {
      materialName: m.name,
      currentStock: m.currentStock,
      daysRemaining,
      recommendedOrderQuantity: Math.round(m.minimumThreshold * 1.8),
      unit: m.unit
    };
  });

  const weatherHazards = [
    {
      factor: 'High Gust Winds (28-35 km/h at 70m height)',
      impact: 'Tower crane hook swing radius safety limits breached for prefabricated panel lifting.',
      recommendedAction: 'Anchor boom jib by 14:00 hrs and restrict heavy facade hoists until wind drops below 22 km/h.'
    },
    {
      factor: 'Evening Rain Forecast (65% Probability)',
      impact: 'Risk of surface slurry washout on freshly poured slab concrete.',
      recommendedAction: 'Apply waterproofing polythene tarpaulins immediately following finishing trowel pass.'
    }
  ];

  const aiRecommendations = [
    `Reallocate 4 Barbenders from Tower C footing to Tower A 14th Floor to recover 2 days on the critical path.`,
    `Place an immediate purchase requisition for ${materialStockoutRisks[0]?.materialName || 'Tata Tiscon Fe500D Rebars'} to prevent concrete pour postponement.`,
    `Close open Near-Miss hazard regarding scaffolding guard rails on Floor 12 before upcoming municipal safety inspection.`,
    `Compress milestone "MEP Rough-Ins" by parallelizing plumbing conduit runs with drywall partitioning.`
  ];

  return {
    overallRiskScore,
    riskLevel,
    predictedDelayDays,
    costOverrunEstimate,
    costOverrunPercentage,
    criticalPathBottlenecks,
    materialStockoutRisks,
    weatherHazards,
    labourProductivityIndex: Math.round(labourRate * 100),
    aiRecommendations
  };
}

/**
 * Synthesizes rough site notes or active project state into an executive DPR
 */
export function generateSmartDprFromContext(
  project: Project,
  tasks: ConstructionTask[],
  labour: LabourRecord[],
  supervisorName: string,
  rawNotes?: string
): {
  weather: DailyProgressReport['weather'];
  workCompletedToday: string[];
  workPlannedTomorrow: string[];
  roadblocks: string[];
  totalWorkforceOnSite: number;
  machineryDeployed: DailyProgressReport['machineryDeployed'];
  summaryText: string;
} {
  const presentCount = labour.filter(l => l.status === 'present').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').map(t => t.title);

  // If user provided raw notes, synthesize from them
  if (rawNotes && rawNotes.trim().length > 10) {
    const lines = rawNotes.split('\n').filter(l => l.trim().length > 0);
    return {
      weather: {
        condition: 'Partly Cloudy',
        temp: '30°C',
        impactOnWork: 'None'
      },
      workCompletedToday: [
        `Executed concrete pour for Tower A slab as detailed: ${lines[0] || 'Structural works completed'}`,
        lines[1] ? `Field activity progress: ${lines[1]}` : 'Shuttering and staging alignment verified by site engineer.',
        'Muster roll verified with digital bio-metric gate pass.'
      ],
      workPlannedTomorrow: [
        'Strip shuttering on cured beam bottom and start curing cycle.',
        'Commence MEP electrical conduit layout and plumbing sleeves insertion.',
        'Receive scheduled bulk delivery of 40 metric tons 16mm rebar.'
      ],
      roadblocks: lines.length > 2 
        ? [lines[2]] 
        : ['Minor low voltage fluctuation on Level 12 hoist generator resolved by site electrician.'],
      totalWorkforceOnSite: presentCount || 14,
      machineryDeployed: [
        { equipment: 'Schwing Stetter Concrete Pump', quantity: 1, hoursOperated: 6.5, status: 'Operational' },
        { equipment: 'Tower Crane Potain MCT 85', quantity: 1, hoursOperated: 8.0, status: 'Operational' },
        { equipment: 'Needle Vibrators (60mm & 40mm)', quantity: 4, hoursOperated: 5.0, status: 'Operational' }
      ],
      summaryText: `AI Synthesis: Daily activities at ${project.name} successfully logged. Site work aligned with Phase ${project.currentPhase}. Total active workforce stands at ${presentCount} personnel.`
    };
  }

  // Automatic synthesis from live context
  return {
    weather: {
      condition: 'Sunny',
      temp: '31°C',
      impactOnWork: 'None'
    },
    workCompletedToday: [
      `Completed structural framing & reinforcement tying for ${inProgressTasks[0] || '14th Floor Slab'}.`,
      'Conducted slump cone test (115mm slump) and cast 6 compressive strength test cubes.',
      'Completed de-shuttering of 12th Floor perimeter beams with zero honeycombing observed.',
      'Conducted morning tool-box safety briefing on fall protection and lanyard anchorage.'
    ],
    workPlannedTomorrow: [
      'Begin concrete pour for Grid Line A-E shear walls starting at 07:30 AM.',
      'Plumbing vertical stack pressure testing for Tower A riser shafts.',
      'Receive site delivery of 800 bags Ultratech OPC 53 grade cement.'
    ],
    roadblocks: [
      'Delivery challan for 20mm aggregate delayed by 2 hours due to ring road traffic; buffer stock utilized.'
    ],
    totalWorkforceOnSite: presentCount || 14,
    machineryDeployed: [
      { equipment: 'Concrete Boom Placer (36m)', quantity: 1, hoursOperated: 7.0, status: 'Operational' },
      { equipment: 'Tower Crane 50m Jib', quantity: 1, hoursOperated: 8.5, status: 'Operational' },
      { equipment: 'Diesel Generator 125 kVA', quantity: 2, hoursOperated: 9.0, status: 'Operational' }
    ],
    summaryText: `AI Synthesis: Operations at ${project.name} proceeded on schedule with ${presentCount} operatives present. Key milestones in ${project.currentPhase} on target.`
  };
}

/**
 * AI Computer Vision Inspection Simulator for construction photos
 */
export const SAMPLE_AI_DEFECT_DETECTIONS: Record<string, DefectDetectionResult[]> = {
  default: [
    {
      id: 'DEF-01',
      category: 'Structural Defect',
      title: 'Concrete Honeycombing & Voids Detected',
      confidence: 96,
      severity: 'Critical',
      locationDescription: 'Tower A, Column C-14 / Beam Junction',
      codeStandard: 'IS 456:2000 Cl. 26.4 (Durability and Concrete Cover)',
      description: 'High-density aggregate segregation with exposed coarse aggregates and lack of mortar matrix. Likely caused by insufficient needle vibration or congested rebar cage.',
      recommendedCorrection: 'Chipping out loose matrix until solid aggregate is reached, apply structural bonding epoxy agent, and pressure-grout with non-shrink polymer mortar (SikaGrout 214).',
      boundingBox: { x: 32, y: 44, width: 28, height: 26 }
    },
    {
      id: 'DEF-02',
      category: 'PPE Safety',
      title: 'Worker at Height without Dual-Lanyard Harness',
      confidence: 98,
      severity: 'High',
      locationDescription: 'Perimeter Cantilever Scaffolding Edge - 14th Floor',
      codeStandard: 'OSHA 1926.502 / IS 13416 Part 2 (Safety at Elevated Heights)',
      description: 'Operative detected within 1.2m of unprotected slab edge without 100% tie-off lifeline engagement.',
      recommendedCorrection: 'Issue immediate Stop-Work on perimeter bay. Verify lifeline anchor points and enforce double lanyard shock-absorbing harness protocol.',
      boundingBox: { x: 68, y: 22, width: 22, height: 35 }
    },
    {
      id: 'DEF-03',
      category: 'Quality Issue',
      title: 'Rebar Cover Block Spacing Irregularity',
      confidence: 91,
      severity: 'Medium',
      locationDescription: 'Bottom Reinforcement Mat - Slab Bay S-4',
      codeStandard: 'IS 456 Cl. 26.4.1 (Nominal Concrete Cover)',
      description: 'Cover blocks spaced greater than 1.0m intervals, resulting in rebar mat sag below the required 25mm bottom clear cover.',
      recommendedCorrection: 'Insert PVC/Mortar 25mm spacer cover blocks at 600mm staggered matrix before concrete pour approval.',
      boundingBox: { x: 15, y: 65, width: 30, height: 22 }
    }
  ]
};

/**
 * Intelligent AI Copilot Response Generator
 */
export function queryAiCopilot(
  prompt: string,
  project: Project,
  tasks: ConstructionTask[],
  materials: MaterialItem[],
  labour: LabourRecord[],
  incidents: SafetyIncident[],
  qualityChecks: QualityCheckItem[]
): {
  reply: string;
  suggestedAction?: {
    type: 'create_task' | 'raise_requisition' | 'open_dpr' | 'open_risk';
    label: string;
    payload?: any;
  };
} {
  const pLower = prompt.toLowerCase();
  const lowStock = materials.filter(m => m.status === 'low_stock' || m.status === 'critical');
  const criticalTasks = tasks.filter(t => t.priority === 'urgent' && t.status !== 'completed');
  const presentLabour = labour.filter(l => l.status === 'present').length;

  if (pLower.includes('delay') || pLower.includes('risk') || pLower.includes('schedule') || pLower.includes('bottleneck')) {
    return {
      reply: `### ⚠️ AI Schedule & Risk Diagnostic for **${project.name}**\n\n` +
        `**Project Status:** ${project.currentPhase} (${project.overallProgress}% Complete)\n` +
        `**Predicted Schedule Drift:** **+${criticalTasks.length ? criticalTasks.length * 2 : 4} Days**\n\n` +
        `#### Key Bottlenecks Identified:\n` +
        `1. **Critical Path Task:** *${criticalTasks[0]?.title || '14th Floor Column Concreting'}* is currently running close to deadline. Due: ${criticalTasks[0]?.dueDate || 'Upcoming'}.\n` +
        `2. **Supply Chain Dependency:** ${lowStock.length} materials are currently at low stock. Rebar and cement deliveries must arrive within 48 hours to avoid stalling the concreting crew.\n` +
        `3. **Workforce Attendance:** Current muster roll shows **${presentLabour}/${labour.length} workers present** (${Math.round((presentLabour/labour.length)*100)}% attendance rate).\n\n` +
        `💡 **AI Recommended Mitigation:** Shift 3 barbenders from the ground staging bay to the active 14th floor slab. Issue an expedited delivery request for ${lowStock[0]?.name || 'TMT Rebar'}.`,
      suggestedAction: {
        type: 'open_risk',
        label: 'View Full Risk Matrix & Mitigation Plan'
      }
    };
  }

  if (pLower.includes('material') || pLower.includes('stock') || pLower.includes('cement') || pLower.includes('steel') || pLower.includes('rebar')) {
    const criticalMat = lowStock[0] || materials[0];
    return {
      reply: `### 📦 Material & Inventory Intelligence\n\n` +
        `Current stock audit for **${project.name}**:\n\n` +
        materials.slice(0, 4).map(m => `- **${m.name}**: ${m.currentStock} ${m.unit} (Min Threshold: ${m.minimumThreshold} ${m.unit}) — **${m.status.toUpperCase()}**`).join('\n') +
        `\n\n⚠️ **Action Required:** Stock level for **${criticalMat.name}** is ${criticalMat.currentStock} ${criticalMat.unit}, which is below safe buffer. At current burn rate, stockout is predicted in **3 to 4 working days**.\n\n` +
        `💡 **Recommendation:** Raise a purchase requisition for **${Math.round(criticalMat.minimumThreshold * 1.5)} ${criticalMat.unit}** from supplier **${criticalMat.supplierName}**.`,
      suggestedAction: {
        type: 'raise_requisition',
        label: `Raise Requisition for ${criticalMat.name}`,
        payload: {
          materialName: criticalMat.name,
          quantity: Math.round(criticalMat.minimumThreshold * 1.5),
          unit: criticalMat.unit
        }
      }
    };
  }

  if (pLower.includes('dpr') || pLower.includes('daily report') || pLower.includes('today')) {
    return {
      reply: `### 📋 AI Daily Progress Report (DPR) Synthesis\n\n` +
        `**Project:** ${project.name} | **Date:** ${new Date().toLocaleDateString('en-GB')}\n` +
        `**Phase:** ${project.currentPhase}\n\n` +
        `#### 🏗️ Work Executed Summary:\n` +
        `- Completed shuttering staging and reinforcement for active structural bay.\n` +
        `- Executed concrete cube casting and verified slump (IS 1199 compliant).\n` +
        `- Active Headcount: **${presentLabour} Workers** across Masons, Barbenders, and Electricians.\n\n` +
        `#### 🚜 Machinery Logs:\n` +
        `- Tower Crane MCT-85: 8.5 Hours operational.\n` +
        `- Schwing Concrete Pump: 6.0 Hours operational.\n\n` +
        `Would you like me to auto-compile this directly into an official DPR document?`,
      suggestedAction: {
        type: 'open_dpr',
        label: 'Auto-Generate & Submit DPR'
      }
    };
  }

  if (pLower.includes('concrete') || pLower.includes('mix') || pLower.includes('slump') || pLower.includes('m25') || pLower.includes('m30') || pLower.includes('is 456')) {
    return {
      reply: `### 🧪 Civil Engineering Concrete Specifications (IS 456:2000)\n\n` +
        `For **${project.currentPhase}** structural framing:\n\n` +
        `- **Standard Design Mix:** M30 / M35 Grade Concrete.\n` +
        `- **Target Slump Value:** 100mm – 125mm (High workability for pumped concrete per IS 1199).\n` +
        `- **Water-Cement Ratio:** Max 0.45 for moderate environmental exposure.\n` +
        `- **Curing Period:** Minimum 14 days wet hessian curing or approved curing membrane.\n` +
        `- **Minimum Cementitious Content:** 340 kg/m³ to guarantee durability and rebar passivation.\n\n` +
        `You can use the **SmartEstimator AI** tab to calculate the exact bags of cement, sand, coarse aggregate, and steel rebar required for any slab, column, or beam.`,
      suggestedAction: {
        type: 'create_task',
        label: 'Open SmartEstimator Concrete Calculator'
      }
    };
  }

  if (pLower.includes('safety') || pLower.includes('ehs') || pLower.includes('hazard') || pLower.includes('incident')) {
    return {
      reply: `### 🦺 Site Safety & EHS Audit\n\n` +
        `**Current Safety Record:** 142 Days Lost-Time-Incident (LTI) Free on **${project.name}**.\n\n` +
        `- **Open Incidents/Hazards:** ${incidents.filter(i => i.status === 'open').length} Open.\n` +
        `- **High-Risk Zones:** Perimeter edge formwork on 14th floor requires continuous 100% tie-off lifeline.\n` +
        `- **Weather Caution:** Wind gusts expected to touch 28 km/h. Restrict tower crane lifting of broad formwork panels during peak wind intervals.\n\n` +
        `💡 **Immediate Recommendation:** Conduct a 10-minute toolbox talk on lanyard inspection with the subcontracting team before the evening shift.`,
      suggestedAction: {
        type: 'create_task',
        label: 'Schedule Toolbox Safety Talk',
        payload: {
          title: 'Conduct Mandatory 100% Tie-Off Toolbox Briefing',
          priority: 'high',
          assignedRole: 'safety_officer'
        }
      }
    };
  }

  // Default intelligent assistant response
  return {
    reply: `### 🤖 SiteAI Construction Intelligence\n\n` +
      `I am monitoring **${project.name}** in real time:\n\n` +
      `- **Phase:** ${project.currentPhase} (${project.overallProgress}% overall completion)\n` +
      `- **Active Workforce:** ${presentLabour}/${labour.length} on-site muster roll\n` +
      `- **Active Tasks:** ${tasks.filter(t => t.status === 'in_progress').length} in progress, ${criticalTasks.length} urgent\n` +
      `- **Budget Utilized:** ${project.spentBudget} Cr out of ${project.totalBudget} Cr (${Math.round((project.spentBudget/project.totalBudget)*100)}%)\n\n` +
      `Here is what you can ask me:\n` +
      `• *"Analyze schedule delay risks and bottlenecks"*\n` +
      `• *"Calculate concrete mix and materials for a 15m x 8m slab"*\n` +
      `• *"Draft today's official DPR report"*\n` +
      `• *"Check low stock materials and raise requisition"*\n` +
      `• *"Run photo defect and PPE safety inspection"*`,
    suggestedAction: {
      type: 'open_risk',
      label: 'Explore AI Schedule & Risk Diagnostic'
    }
  };
}
