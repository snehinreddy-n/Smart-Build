import { 
  Project, 
  ConstructionTask, 
  DailyProgressReport, 
  LabourRecord, 
  MaterialItem, 
  MaterialRequisition, 
  ExpenseRecord, 
  SafetyIncident, 
  QualityCheckItem, 
  SitePhotograph, 
  ProjectDocument, 
  Stakeholder, 
  RoleConfig,
  UserRole,
  PermissionAction
} from '../types';

export interface PermissionMeta {
  id: PermissionAction;
  label: string;
  category: 'Project & Schedule' | 'Tasks & Execution' | 'Daily Reporting' | 'Workforce & Labour' | 'Materials & Inventory' | 'Finance & Budget' | 'Quality, Safety & Engineering';
  description: string;
}

export const ALL_PERMISSIONS_METADATA: PermissionMeta[] = [
  {
    id: 'manage_projects',
    label: 'Manage Projects & Milestones',
    category: 'Project & Schedule',
    description: 'Create, update project details, phases, dates, and milestone schedules.'
  },
  {
    id: 'approve_milestones',
    label: 'Approve Milestones',
    category: 'Project & Schedule',
    description: 'Formally sign off and authorize completed milestones and phase transitions.'
  },
  {
    id: 'manage_tasks',
    label: 'Create, Assign & Delete Tasks',
    category: 'Tasks & Execution',
    description: 'Full administrative control over work packages, task creation, dependencies, priority, and deletions.'
  },
  {
    id: 'update_task_progress',
    label: 'Update Task Progress & Hours',
    category: 'Tasks & Execution',
    description: 'Update completion percentage %, log working hours, change status (Todo/In Progress/Review/Done).'
  },
  {
    id: 'create_dpr',
    label: 'Create & Edit Daily Reports (DPR)',
    category: 'Daily Reporting',
    description: 'Log daily field work progress, weather conditions, equipment usage, site hurdles, and contractor headcount.'
  },
  {
    id: 'approve_dpr',
    label: 'Approve & Sign Off DPR',
    category: 'Daily Reporting',
    description: 'Review and grant management sign-off on daily progress reports submitted from the site.'
  },
  {
    id: 'manage_labour',
    label: 'Mark Attendance & Overtime',
    category: 'Workforce & Labour',
    description: 'Daily muster roll check-in (Present/Half Day/Absent), shift hours, and overtime tracking.'
  },
  {
    id: 'approve_workers',
    label: 'Approve Worker Registrations',
    category: 'Workforce & Labour',
    description: 'Review and approve or decline newly registered site workers before granting portal access and muster enrollment.'
  },
  {
    id: 'manage_wages',
    label: 'Manage Wage Rates & Payroll',
    category: 'Workforce & Labour',
    description: 'Configure and update daily wage rates, overtime rates, and approve labour payroll payouts.'
  },
  {
    id: 'manage_inventory',
    label: 'Manage Inventory & Stock Levels',
    category: 'Materials & Inventory',
    description: 'Add material SKUs, update warehouse stock counts, unit costs, and minimum threshold alerts.'
  },
  {
    id: 'request_materials',
    label: 'Raise Material Requisitions',
    category: 'Materials & Inventory',
    description: 'Request cement, steel, bricks, aggregate, or consumables needed for on-site execution.'
  },
  {
    id: 'dispatch_materials',
    label: 'Dispatch Materials & Deliveries',
    category: 'Materials & Inventory',
    description: 'Suppliers mark orders as In Transit / Delivered, update challan numbers, and delivery dates.'
  },
  {
    id: 'approve_materials',
    label: 'Approve Purchase Orders (PO)',
    category: 'Materials & Inventory',
    description: 'Approve or reject material purchase orders and release delivery requests to vendors.'
  },
  {
    id: 'manage_finances',
    label: 'Log Expenses & Vouchers',
    category: 'Finance & Budget',
    description: 'Record project expenses, petty cash vouchers, vendor bills, and attach receipts.'
  },
  {
    id: 'approve_expenses',
    label: 'Approve Expense Vouchers',
    category: 'Finance & Budget',
    description: 'Authorize and sign off expense claims, releases, and budget adjustments.'
  },
  {
    id: 'manage_safety',
    label: 'Manage EHS Incidents & Hazards',
    category: 'Quality, Safety & Engineering',
    description: 'Log safety violations, hazardous conditions, implement corrective action, and close incident tickets.'
  },
  {
    id: 'conduct_qa_qc',
    label: 'Conduct & Certify QA/QC Tests',
    category: 'Quality, Safety & Engineering',
    description: 'Record lab compression tests, slump tests, ultrasonic tests, and certify Pass/Fail/Conditional.'
  },
  {
    id: 'manage_blueprints',
    label: 'Manage Blueprints & CAD Drawings',
    category: 'Quality, Safety & Engineering',
    description: 'Upload architectural AFC drawings, structural revisions, MEP schematics, and update revision codes.'
  }
];

export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, PermissionAction[]> = {
  owner: [
    'approve_milestones',
    'approve_expenses'
  ],
  project_manager: [
    'manage_projects',
    'approve_milestones',
    'manage_tasks',
    'update_task_progress',
    'create_dpr',
    'approve_dpr',
    'manage_labour',
    'approve_workers',
    'manage_wages',
    'manage_inventory',
    'request_materials',
    'approve_materials',
    'manage_finances',
    'approve_expenses',
    'manage_safety',
    'conduct_qa_qc',
    'manage_blueprints'
  ],
  civil_engineer: [
    'manage_blueprints',
    'conduct_qa_qc',
    'update_task_progress',
    'request_materials'
  ],
  site_supervisor: [
    'create_dpr',
    'manage_labour',
    'request_materials',
    'update_task_progress',
    'manage_safety'
  ],
  contractor: [
    'update_task_progress',
    'manage_labour',
    'request_materials'
  ],
  supplier: [
    'dispatch_materials',
    'manage_inventory'
  ],
  safety_officer: [
    'manage_safety',
    'conduct_qa_qc',
    'create_dpr'
  ],
  worker: [
    'update_task_progress'
  ]
};

export const ROLE_CONFIGS: Record<UserRole, RoleConfig> = {
  owner: {
    id: 'owner',
    name: 'Building Owner / Client',
    badge: 'Owner / Investor',
    description: 'Executive project visibility, high-level milestone approvals, financial status, and live camera feeds.',
    color: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    permissions: DEFAULT_ROLE_PERMISSIONS.owner
  },
  project_manager: {
    id: 'project_manager',
    name: 'Project Manager',
    badge: 'PM Lead',
    description: 'Full administrative control over schedule, resource allocation, budget authorizations, and risk mitigation.',
    color: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    permissions: DEFAULT_ROLE_PERMISSIONS.project_manager
  },
  civil_engineer: {
    id: 'civil_engineer',
    name: 'Civil Engineer / Architect',
    badge: 'Lead Engineer',
    description: 'Oversees structural execution, technical blueprints, QA/QC testing, and engineering specifications.',
    color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    permissions: DEFAULT_ROLE_PERMISSIONS.civil_engineer
  },
  site_supervisor: {
    id: 'site_supervisor',
    name: 'Site Supervisor / Foreman',
    badge: 'Site Supervisor',
    description: 'Direct field operational management: logs DPRs, records labour attendance, and material inward GRN.',
    color: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    permissions: DEFAULT_ROLE_PERMISSIONS.site_supervisor
  },
  contractor: {
    id: 'contractor',
    name: 'Contractor / Subcontractor',
    badge: 'Trade Contractor',
    description: 'Executes assigned work packages, manages trade crews, reports task completions and equipment usage.',
    color: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    permissions: DEFAULT_ROLE_PERMISSIONS.contractor
  },
  supplier: {
    id: 'supplier',
    name: 'Material Supplier',
    badge: 'Supplier / Logistics',
    description: 'Receives purchase orders, coordinates dispatches, tracks inventory stock replenishment, and uploads challans.',
    color: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
    permissions: DEFAULT_ROLE_PERMISSIONS.supplier
  },
  safety_officer: {
    id: 'safety_officer',
    name: 'Quality & Safety (EHS) Officer',
    badge: 'EHS Safety Officer',
    description: 'Enforces workplace safety standards, PPE audits, accident prevention, and OSHA/IS compliance.',
    color: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    permissions: DEFAULT_ROLE_PERMISSIONS.safety_officer
  },
  worker: {
    id: 'worker',
    name: 'Site Worker / Trade Operative',
    badge: 'Site Worker',
    description: 'Skilled tradesperson or site operative: checks assigned work areas, logs task progress, views safety alerts and muster status.',
    color: 'bg-teal-500/20 text-teal-700 dark:text-teal-300 border-teal-500/30',
    permissions: DEFAULT_ROLE_PERMISSIONS.worker
  }
};

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'PRJ-001',
    name: 'Skyline Heights Luxury Tower',
    code: 'SKH-BLR-01',
    type: 'Residential High-Rise',
    location: 'Outer Ring Road, Marathahalli, Bengaluru',
    client: 'Skyline Urban Infra Developers Ltd.',
    projectManager: 'Er. Rajesh V. Sharma (PMP)',
    startDate: '2024-03-15',
    estimatedEndDate: '2025-12-20',
    totalBudget: 420000000, // ₹42.00 Cr
    spentBudget: 289800000, // ₹28.98 Cr
    overallProgress: 68,
    status: 'On Track',
    currentPhase: 'Superstructure & RCC Framing',
    siteArea: '145,000 sq.ft',
    floors: '2 Basements + Ground + 24 Floors',
    coverImage: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1200&q=80',
    description: 'Premium ultra-luxury 24-storey residential tower featuring seismic zone-II structural design, dual high-speed lift shafts, clubhouse, and green building platinum pre-certification.',
    milestones: [
      { id: 'M-101', title: 'Site Excavation & Shoring Piles', phase: 'Excavation & Earthwork', targetDate: '2024-05-15', completedDate: '2024-05-10', status: 'completed', progress: 100, budget: 35000000, actualCost: 33800000 },
      { id: 'M-102', title: 'Raft Foundation & Basement Slabs', phase: 'Substructure & Foundation', targetDate: '2024-08-30', completedDate: '2024-08-25', status: 'completed', progress: 100, budget: 78000000, actualCost: 77500000 },
      { id: 'M-103', title: 'RCC Core & Columns Up to 18th Floor', phase: 'Superstructure & RCC Framing', targetDate: '2025-02-28', status: 'in_progress', progress: 75, budget: 145000000, actualCost: 112000000 },
      { id: 'M-104', title: 'MEP Conduits & Piping (1st to 12th Floor)', phase: 'MEP & Utilities', targetDate: '2025-04-30', status: 'in_progress', progress: 45, budget: 62000000, actualCost: 34500000 },
      { id: 'M-105', title: 'AAC Block Masonry & Internal Plastering', phase: 'Masonry & Plastering', targetDate: '2025-07-31', status: 'pending', progress: 15, budget: 48000000, actualCost: 9500000 },
      { id: 'M-106', title: 'Façade Glazing, Elevators & Final Handover', phase: 'Quality Audit & Handover', targetDate: '2025-12-20', status: 'pending', progress: 0, budget: 52000000, actualCost: 2500000 }
    ]
  },
  {
    id: 'PRJ-002',
    name: 'Greenfield Tech Campus - Block B',
    code: 'GTC-WFD-02',
    type: 'Commercial Office Complex',
    location: 'EPIP Zone, Whitefield, Bengaluru',
    client: 'Greenfield Realty & IT Hubs',
    projectManager: 'Er. Ananya Sengupta',
    startDate: '2024-06-01',
    estimatedEndDate: '2026-03-31',
    totalBudget: 680000000,
    spentBudget: 278800000,
    overallProgress: 41,
    status: 'Active',
    currentPhase: 'Substructure & Foundation',
    siteArea: '320,000 sq.ft',
    floors: '3 Basements + 12 Office Floors + Terrace Food Court',
    coverImage: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
    description: 'Next-generation Grade-A commercial tech facility with post-tensioned slabs, intelligent HVAC centralized systems, and LEED Zero Carbon compliance.',
    milestones: [
      { id: 'M-201', title: 'Diaphragm Wall & Bulk Excavation', phase: 'Excavation & Earthwork', targetDate: '2024-08-30', completedDate: '2024-08-28', status: 'completed', progress: 100, budget: 95000000, actualCost: 93500000 },
      { id: 'M-202', title: 'Deep Foundation Piling (320 Nos)', phase: 'Substructure & Foundation', targetDate: '2024-12-15', completedDate: '2024-12-20', status: 'completed', progress: 100, budget: 135000000, actualCost: 138000000 },
      { id: 'M-203', title: 'Podium Retaining Walls & Lower Basements', phase: 'Substructure & Foundation', targetDate: '2025-03-30', status: 'in_progress', progress: 60, budget: 110000000, actualCost: 68500000 },
      { id: 'M-204', title: 'PT Slab Framing (Level 1 to 6)', phase: 'Superstructure & RCC Framing', targetDate: '2025-08-15', status: 'pending', progress: 0, budget: 180000000, actualCost: 0 }
    ]
  },
  {
    id: 'PRJ-003',
    name: 'Metropolitan Metro Transit Station',
    code: 'MMT-STN-09',
    type: 'Infrastructure',
    location: 'Central Junction, Bengaluru Metro Line 3',
    client: 'Bangalore Metro Rail Corporation',
    projectManager: 'Er. K. R. Nambiar',
    startDate: '2023-09-01',
    estimatedEndDate: '2025-06-30',
    totalBudget: 850000000,
    spentBudget: 722500000,
    overallProgress: 85,
    status: 'On Track',
    currentPhase: 'Interior & Finishing',
    siteArea: '95,000 sq.ft',
    floors: 'Underground Concourse + Elevated Track Level',
    coverImage: 'https://images.unsplash.com/photo-1590496793929-36417d3117de?auto=format&fit=crop&w=1200&q=80',
    description: 'Multi-modal transit hub integrating underground passenger concourses, platform screen doors, automated ticketing gates, and elevated viaduct tracks.',
    milestones: [
      { id: 'M-301', title: 'Cut & Cover Box Tunnel Structure', phase: 'Substructure & Foundation', targetDate: '2024-03-31', completedDate: '2024-03-25', status: 'completed', progress: 100, budget: 320000000, actualCost: 318000000 },
      { id: 'M-302', title: 'Pier Caps & Precast U-Girder Erection', phase: 'Superstructure & RCC Framing', targetDate: '2024-09-30', completedDate: '2024-10-05', status: 'completed', progress: 100, budget: 260000000, actualCost: 265000000 },
      { id: 'M-303', title: 'Concourse Flooring & Platform Screen Doors', phase: 'Interior & Finishing', targetDate: '2025-03-15', status: 'in_progress', progress: 80, budget: 160000000, actualCost: 125000000 },
      { id: 'M-304', title: 'Signaling, Safety Testing & Handover', phase: 'Quality Audit & Handover', targetDate: '2025-06-30', status: 'pending', progress: 30, budget: 110000000, actualCost: 14500000 }
    ]
  }
];

export const INITIAL_TASKS: ConstructionTask[] = [
  {
    id: 'TSK-101',
    projectId: 'PRJ-001',
    title: '17th Floor RCC Slab Shuttering & Rebar Tying',
    description: 'Inspect M25 steel binding for negative moment rebars in zone B-4. Ensure 25mm PVC cover blocks installed at 1.0m spacing.',
    phase: 'Superstructure & RCC Framing',
    assignedTo: 'Vikram Choudhary (Shuttering Foreman)',
    assignedRole: 'contractor',
    priority: 'urgent',
    status: 'in_progress',
    startDate: '2025-02-10',
    dueDate: '2025-02-16',
    progress: 80,
    locationOnSite: 'Tower A - 17th Floor Slab',
    estimatedHours: 48,
    loggedHours: 38,
    tags: ['RCC', 'Shuttering', 'Inspection Pending']
  },
  {
    id: 'TSK-102',
    projectId: 'PRJ-001',
    title: 'M35 Ready-Mix Concrete Pour - 16th Floor Shear Walls',
    description: 'Coordinate with supplier for continuous 8 transit mixers (48 m³). Monitor slump at 120mm ± 15mm with needle vibrators.',
    phase: 'Superstructure & RCC Framing',
    assignedTo: 'Er. Rajesh V. Sharma',
    assignedRole: 'civil_engineer',
    priority: 'urgent',
    status: 'todo',
    startDate: '2025-02-15',
    dueDate: '2025-02-17',
    progress: 10,
    locationOnSite: 'Tower A - Core Lift Shaft 16F',
    estimatedHours: 18,
    loggedHours: 2,
    tags: ['Concrete Pour', 'RMC', 'Critical Path']
  },
  {
    id: 'TSK-103',
    projectId: 'PRJ-001',
    title: 'Electrical Conduit & Fire Sprinkler Pipe Concealment',
    description: 'Install 25mm heavy gauge FRLS PVC electrical conduits in ceiling slab before bottom reinforcement tie-up on 18th floor.',
    phase: 'MEP & Utilities',
    assignedTo: 'Suresh Kumar (MEP Subcontractor)',
    assignedRole: 'contractor',
    priority: 'high',
    status: 'in_progress',
    startDate: '2025-02-12',
    dueDate: '2025-02-18',
    progress: 60,
    locationOnSite: 'Tower A - 18th Floor Slab',
    estimatedHours: 32,
    loggedHours: 20,
    tags: ['MEP', 'Electrical', 'Fire Safety']
  },
  {
    id: 'TSK-104',
    projectId: 'PRJ-001',
    title: 'Tower Crane Mast Section Extension & Anchor Jacking',
    description: 'Third collar tie installation on 14th floor level. Third-party structural safety inspection certified before operation.',
    phase: 'Superstructure & RCC Framing',
    assignedTo: 'Apex Plant & Equipment Ltd.',
    assignedRole: 'contractor',
    priority: 'medium',
    status: 'completed',
    startDate: '2025-02-05',
    dueDate: '2025-02-09',
    progress: 100,
    locationOnSite: 'Main Yard Crane Bay TC-01',
    estimatedHours: 24,
    loggedHours: 22,
    tags: ['Plant Machinery', 'Safety Sign-off']
  },
  {
    id: 'TSK-105',
    projectId: 'PRJ-001',
    title: 'AAC Blockwork Joint Mortar Testing (9th to 11th Floor)',
    description: 'Ensure 3mm adhesive polymer thin-bed mortar thickness with shear bond strength check at random batch samples.',
    phase: 'Masonry & Plastering',
    assignedTo: 'Ramesh Babu (Site Supervisor)',
    assignedRole: 'site_supervisor',
    priority: 'medium',
    status: 'review',
    startDate: '2025-02-08',
    dueDate: '2025-02-14',
    progress: 90,
    locationOnSite: 'Tower A - Floors 9 to 11',
    estimatedHours: 30,
    loggedHours: 28,
    tags: ['Quality QA/QC', 'Masonry']
  },
  {
    id: 'TSK-106',
    projectId: 'PRJ-001',
    title: 'Perimeter Safety Netting & Edge Fall Protection Audit',
    description: 'Replace weathered safety catch nets along west wing perimeter floors 14 to 17. Verify double lanyard harness points.',
    phase: 'Quality Audit & Handover',
    assignedTo: 'Mohan Lal (EHS Officer)',
    assignedRole: 'safety_officer',
    priority: 'urgent',
    status: 'completed',
    startDate: '2025-02-11',
    dueDate: '2025-02-12',
    progress: 100,
    locationOnSite: 'West Façade Exterior',
    estimatedHours: 12,
    loggedHours: 10,
    tags: ['Safety', 'OSHA Compliance', 'PPE']
  },
  {
    id: 'TSK-107',
    projectId: 'PRJ-001',
    title: 'Plumbing Risers & Pressure Testing on 7th-10th Floors',
    description: 'Hydrostatic pressure testing at 10 kg/cm² for 4 hours on CPVC hot and cold distribution lines.',
    phase: 'MEP & Utilities',
    assignedTo: 'AquaTech Systems',
    assignedRole: 'contractor',
    priority: 'medium',
    status: 'todo',
    startDate: '2025-02-18',
    dueDate: '2025-02-23',
    progress: 0,
    locationOnSite: 'Shaft No. 3 (East Wing)',
    estimatedHours: 20,
    loggedHours: 0,
    tags: ['Plumbing', 'Testing']
  }
];

export const INITIAL_DPRS: DailyProgressReport[] = [
  {
    id: 'DPR-2025-02-14',
    projectId: 'PRJ-001',
    date: '2025-02-14',
    supervisorName: 'Ramesh Babu',
    weather: {
      condition: 'Sunny',
      temp: '31°C',
      impactOnWork: 'None'
    },
    workCompletedToday: [
      'Completed steel reinforcement binding for 17th floor slab panel C & D (approx. 4.8 tons Fe-550 TMT rebars tied).',
      'Tower Crane TC-01 hoisted 22 bundles of shuttering plywood and 15 bundles of scaffolding props to floor 18.',
      'AAC masonry walls laid on 10th floor east flats (120 sq.m of wall area completed).',
      'Concealed plumbing chase cutting completed on 8th floor bathrooms (Units 801 to 804).'
    ],
    workPlannedTomorrow: [
      'Structural inspection of 17th floor slab steel by Lead Structural Engineer before 2:00 PM.',
      'Commence M35 concrete pump setup for pouring shear wall SW-4 and lift core columns.',
      'Delivery receipt of 400 bags of OPC-53 cement and 20 tons of 16mm rebar.'
    ],
    roadblocks: [
      'Minor delay in transit mixer arrival due to morning peak traffic on Outer Ring Road (cleared by 11:30 AM).'
    ],
    totalWorkforceOnSite: 64,
    machineryDeployed: [
      { equipment: 'Potain Tower Crane (TC-01)', quantity: 1, hoursOperated: 8.5, status: 'Operational' },
      { equipment: 'Schwing Stetter Concrete Pump', quantity: 1, hoursOperated: 4.0, status: 'Operational' },
      { equipment: 'Passenger & Material Hoist (Twin Cage)', quantity: 2, hoursOperated: 9.0, status: 'Operational' },
      { equipment: 'Bar Bending & Cutting Machine', quantity: 2, hoursOperated: 7.5, status: 'Operational' }
    ],
    photos: [
      'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80'
    ],
    supervisorSignOff: true,
    status: 'approved'
  },
  {
    id: 'DPR-2025-02-13',
    projectId: 'PRJ-001',
    date: '2025-02-13',
    supervisorName: 'Ramesh Babu',
    weather: {
      condition: 'Sunny',
      temp: '30°C',
      impactOnWork: 'None'
    },
    workCompletedToday: [
      'Formwork erect for 17th floor slab beams (140 running meters).',
      'Deshuttering of 15th floor slab beams after 14-day curing strength verification (cube test achieved 32.4 N/mm²).',
      'Toolbox safety meeting conducted at 8:00 AM covering working at heights and harness anchor checks.'
    ],
    workPlannedTomorrow: [
      'Commence rebar placing for 17th floor slab panel C.',
      'Plumbing chase cutting on 8th floor.'
    ],
    roadblocks: [],
    totalWorkforceOnSite: 62,
    machineryDeployed: [
      { equipment: 'Potain Tower Crane (TC-01)', quantity: 1, hoursOperated: 8.0, status: 'Operational' },
      { equipment: 'Passenger & Material Hoist', quantity: 2, hoursOperated: 8.5, status: 'Operational' }
    ],
    photos: [
      'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80'
    ],
    supervisorSignOff: true,
    status: 'approved'
  }
];

export const INITIAL_LABOUR: LabourRecord[] = [
  { id: 'LAB-01', name: 'Munna Lal', trade: 'Mason', contractorName: 'Sri Balaji Civil Works', contactNumber: '+91 98450 12041', dailyWageRate: 950, status: 'present', shiftHours: 8, overtimeHours: 1, assignedArea: 'Floor 10 Masonry', safetyBriefingAttended: true },
  { id: 'LAB-02', name: 'Dharmendra Yadav', trade: 'Mason', contractorName: 'Sri Balaji Civil Works', contactNumber: '+91 98450 12042', dailyWageRate: 950, status: 'present', shiftHours: 8, overtimeHours: 0, assignedArea: 'Floor 10 Masonry', safetyBriefingAttended: true },
  { id: 'LAB-03', name: 'Santosh Kumar', trade: 'Steel Fixer / Barbender', contractorName: 'Apex Rebar Erectors', contactNumber: '+91 98450 12043', dailyWageRate: 1050, status: 'present', shiftHours: 8, overtimeHours: 2, assignedArea: '17th Floor Slab Steel', safetyBriefingAttended: true },
  { id: 'LAB-04', name: 'Birender Singh', trade: 'Steel Fixer / Barbender', contractorName: 'Apex Rebar Erectors', contactNumber: '+91 98450 12044', dailyWageRate: 1050, status: 'present', shiftHours: 8, overtimeHours: 2, assignedArea: '17th Floor Slab Steel', safetyBriefingAttended: true },
  { id: 'LAB-05', name: 'Govind Ram', trade: 'Carpenter / Shuttering', contractorName: 'ShutterCraft Formwork', contactNumber: '+91 98450 12045', dailyWageRate: 1000, status: 'present', shiftHours: 8, overtimeHours: 0, assignedArea: '18th Floor Formwork', safetyBriefingAttended: true },
  { id: 'LAB-06', name: 'Manish Verma', trade: 'Carpenter / Shuttering', contractorName: 'ShutterCraft Formwork', contactNumber: '+91 98450 12046', dailyWageRate: 1000, status: 'present', shiftHours: 8, overtimeHours: 0, assignedArea: '18th Floor Formwork', safetyBriefingAttended: true },
  { id: 'LAB-07', name: 'Arif Khan', trade: 'Heavy Machine Operator', contractorName: 'Direct Site Hire', contactNumber: '+91 98450 12047', dailyWageRate: 1400, status: 'present', shiftHours: 8, overtimeHours: 1.5, assignedArea: 'Tower Crane TC-01', safetyBriefingAttended: true },
  { id: 'LAB-08', name: 'Subhash Mondal', trade: 'Site Welder', contractorName: 'Apex Rebar Erectors', contactNumber: '+91 98450 12048', dailyWageRate: 1100, status: 'present', shiftHours: 8, overtimeHours: 0, assignedArea: 'Column Rebar Couplers', safetyBriefingAttended: true },
  { id: 'LAB-09', name: 'Karthik Raja', trade: 'Electrician', contractorName: 'ElectroSpark MEP', contactNumber: '+91 98450 12049', dailyWageRate: 1050, status: 'present', shiftHours: 8, overtimeHours: 0, assignedArea: '16F Electrical Conduits', safetyBriefingAttended: true },
  { id: 'LAB-10', name: 'Pradeep Das', trade: 'Plumber & Pipe Fitter', contractorName: 'AquaTech Systems', contactNumber: '+91 98450 12050', dailyWageRate: 1000, status: 'present', shiftHours: 8, overtimeHours: 0, assignedArea: 'Shaft 3 Plumbing Risers', safetyBriefingAttended: true },
  { id: 'LAB-11', name: 'Raju Paswan', trade: 'General Labour / Helper', contractorName: 'Sri Balaji Civil Works', contactNumber: '+91 98450 12051', dailyWageRate: 650, status: 'present', shiftHours: 8, overtimeHours: 1, assignedArea: 'Material Moving Yard', safetyBriefingAttended: true },
  { id: 'LAB-12', name: 'Chandan Soren', trade: 'General Labour / Helper', contractorName: 'Sri Balaji Civil Works', contactNumber: '+91 98450 12052', dailyWageRate: 650, status: 'present', shiftHours: 8, overtimeHours: 1, assignedArea: 'Tower A Debris Removal', safetyBriefingAttended: true },
  { id: 'LAB-13', name: 'Sunil Toppo', trade: 'General Labour / Helper', contractorName: 'Sri Balaji Civil Works', contactNumber: '+91 98450 12053', dailyWageRate: 650, status: 'absent', shiftHours: 0, overtimeHours: 0, assignedArea: 'Unassigned', safetyBriefingAttended: false },
  { id: 'LAB-14', name: 'Ganesh Murmu', trade: 'Painter & Finisher', contractorName: 'Elite Coatings', contactNumber: '+91 98450 12054', dailyWageRate: 900, status: 'half_day', shiftHours: 4, overtimeHours: 0, assignedArea: 'Basement 1 Primer Coat', safetyBriefingAttended: true }
];

export const INITIAL_MATERIALS: MaterialItem[] = [
  {
    id: 'MAT-01',
    projectId: 'PRJ-001',
    name: 'Ultratech OPC 53 Grade Cement',
    category: 'Cement',
    unit: 'Bags',
    currentStock: 480,
    minimumThreshold: 200,
    unitPrice: 420,
    supplierName: 'UltraTech Cement Distributors',
    locationStorage: 'Cement Godown Shed A',
    lastRestockedDate: '2025-02-11',
    status: 'in_stock'
  },
  {
    id: 'MAT-02',
    projectId: 'PRJ-001',
    name: 'Tata Tiscon Fe-550D TMT Rebar (16mm)',
    category: 'Steel & Rebars',
    unit: 'Metric Tons',
    currentStock: 14.5,
    minimumThreshold: 20.0,
    unitPrice: 66000,
    supplierName: 'Tata Steel Direct Infrastructure',
    locationStorage: 'Rebar Yard Bay 2',
    lastRestockedDate: '2025-02-06',
    status: 'low_stock'
  },
  {
    id: 'MAT-03',
    projectId: 'PRJ-001',
    name: 'Tata Tiscon Fe-550D TMT Rebar (25mm)',
    category: 'Steel & Rebars',
    unit: 'Metric Tons',
    currentStock: 8.2,
    minimumThreshold: 15.0,
    unitPrice: 67500,
    supplierName: 'Tata Steel Direct Infrastructure',
    locationStorage: 'Rebar Yard Bay 1',
    lastRestockedDate: '2025-02-04',
    status: 'critical'
  },
  {
    id: 'MAT-04',
    projectId: 'PRJ-001',
    name: 'M35 Grade Ready-Mix Concrete (RMC)',
    category: 'Concrete',
    unit: 'Cu. Meters (m³)',
    currentStock: 60,
    minimumThreshold: 40,
    unitPrice: 5100,
    supplierName: 'Prism Johnson ReadyMix',
    locationStorage: 'Batching Plant / Direct Transit Pour',
    lastRestockedDate: '2025-02-12',
    status: 'in_stock'
  },
  {
    id: 'MAT-05',
    projectId: 'PRJ-001',
    name: 'Manufactured Sand (M-Sand - Zone II)',
    category: 'Aggregates & Sand',
    unit: 'Cu. Feet (cft)',
    currentStock: 3200,
    minimumThreshold: 1500,
    unitPrice: 58,
    supplierName: 'Cauvery Aggregates & Stone Quarry',
    locationStorage: 'Aggregate Stockpile Bin 1',
    lastRestockedDate: '2025-02-09',
    status: 'in_stock'
  },
  {
    id: 'MAT-06',
    projectId: 'PRJ-001',
    name: 'Autoclaved Aerated Concrete (AAC) Blocks 600x200x150mm',
    category: 'Bricks & AAC Blocks',
    unit: 'Pieces',
    currentStock: 1850,
    minimumThreshold: 800,
    unitPrice: 82,
    supplierName: 'Magicrete Building Solutions',
    locationStorage: 'Block Pallet Storage Bay 4',
    lastRestockedDate: '2025-02-08',
    status: 'in_stock'
  },
  {
    id: 'MAT-07',
    projectId: 'PRJ-001',
    name: 'Supreme High-Pressure CPVC Pipes 1.5"',
    category: 'Plumbing & Electrical',
    unit: 'Pieces',
    currentStock: 75,
    minimumThreshold: 100,
    unitPrice: 640,
    supplierName: 'Supreme Industries Dist.',
    locationStorage: 'MEP Materials Store C',
    lastRestockedDate: '2025-02-01',
    status: 'low_stock'
  }
];

export const INITIAL_REQUISITIONS: MaterialRequisition[] = [
  {
    id: 'REQ-2025-041',
    projectId: 'PRJ-001',
    materialName: 'Tata Tiscon Fe-550D TMT Rebar (16mm & 25mm)',
    quantityRequested: 35,
    unit: 'Metric Tons',
    requestedBy: 'Er. Rajesh V. Sharma (PM)',
    requestDate: '2025-02-13',
    requiredByDate: '2025-02-17',
    urgency: 'critical',
    status: 'approved',
    notes: 'Urgent for 18th & 19th floor column cage fabrication and shear wall continuity.'
  },
  {
    id: 'REQ-2025-042',
    projectId: 'PRJ-001',
    materialName: 'Ultratech OPC 53 Grade Cement',
    quantityRequested: 500,
    unit: 'Bags',
    requestedBy: 'Ramesh Babu (Supervisor)',
    requestDate: '2025-02-14',
    requiredByDate: '2025-02-18',
    urgency: 'urgent',
    status: 'dispatched',
    notes: 'Expected delivery tomorrow morning via vehicle KA-04-F-8821.'
  },
  {
    id: 'REQ-2025-043',
    projectId: 'PRJ-001',
    materialName: 'Fosroc Nitobond SBR Chemical Bonding Agent',
    quantityRequested: 200,
    unit: 'Litres',
    requestedBy: 'Suresh Kumar (MEP)',
    requestDate: '2025-02-14',
    requiredByDate: '2025-02-21',
    urgency: 'routine',
    status: 'pending',
    notes: 'Required for cold joint preparation during next concrete slab pour.'
  }
];

export const INITIAL_EXPENSES: ExpenseRecord[] = [
  {
    id: 'EXP-101',
    projectId: 'PRJ-001',
    date: '2025-02-14',
    title: 'Weekly Muster Roll Labour Wages (Batch #06)',
    category: 'Labour Wages',
    amount: 384500,
    invoiceNo: 'MUSTER-W06-2025',
    vendorOrPayee: 'Sri Balaji Civil Works & Direct Labour',
    paymentStatus: 'paid',
    approvedBy: 'Er. Rajesh V. Sharma'
  },
  {
    id: 'EXP-102',
    projectId: 'PRJ-001',
    date: '2025-02-12',
    title: 'Supply of 48 m³ Ready-Mix Concrete Grade M35',
    category: 'Materials & Supplies',
    amount: 244800,
    invoiceNo: 'INV-PJ-88319',
    vendorOrPayee: 'Prism Johnson ReadyMix',
    paymentStatus: 'paid',
    approvedBy: 'Er. Rajesh V. Sharma'
  },
  {
    id: 'EXP-103',
    projectId: 'PRJ-001',
    date: '2025-02-10',
    title: 'Potain Tower Crane Monthly Lease & Operator Hire',
    category: 'Machinery & Equipment Rental',
    amount: 420000,
    invoiceNo: 'APEX-CR-0225',
    vendorOrPayee: 'Apex Plant & Equipment Ltd.',
    paymentStatus: 'paid',
    approvedBy: 'Er. Rajesh V. Sharma'
  },
  {
    id: 'EXP-104',
    projectId: 'PRJ-001',
    date: '2025-02-08',
    title: 'TMT Steel Rebars Consignment (40 Tons)',
    category: 'Materials & Supplies',
    amount: 2640000,
    invoiceNo: 'TATA-INF-2025-881',
    vendorOrPayee: 'Tata Steel Direct Infrastructure',
    paymentStatus: 'paid',
    approvedBy: 'Finance Dept.'
  },
  {
    id: 'EXP-105',
    projectId: 'PRJ-001',
    date: '2025-02-06',
    title: 'Subcontractor Running Bill #04 - Shuttering & Formwork',
    category: 'Subcontractor Billing',
    amount: 1150000,
    invoiceNo: 'RA-BILL-04-SC',
    vendorOrPayee: 'ShutterCraft Formwork Solutions',
    paymentStatus: 'under_review',
    approvedBy: 'Er. Rajesh V. Sharma'
  },
  {
    id: 'EXP-106',
    projectId: 'PRJ-001',
    date: '2025-02-03',
    title: 'Safety Harnesses, Full-Body Belts & Karam Hardhats Batch',
    category: 'Safety & PPE Equipment',
    amount: 88500,
    invoiceNo: 'SAFE-BLR-1102',
    vendorOrPayee: 'Karam Safety India Ltd.',
    paymentStatus: 'paid',
    approvedBy: 'Mohan Lal (EHS)'
  },
  {
    id: 'EXP-107',
    projectId: 'PRJ-001',
    date: '2025-01-28',
    title: 'Municipal Structural Staged Inspection & License Fee',
    category: 'Municipal Permits & Inspections',
    amount: 175000,
    invoiceNo: 'BBMP-CHALLAN-9021',
    vendorOrPayee: 'Bruhat Bengaluru Mahanagara Palike',
    paymentStatus: 'paid',
    approvedBy: 'Legal & Liasoning'
  }
];

export const INITIAL_SAFETY_INCIDENTS: SafetyIncident[] = [
  {
    id: 'EHS-001',
    projectId: 'PRJ-001',
    date: '2025-02-12',
    title: 'Loose Scaffolding Clamp on 16th Floor Perimeter',
    location: 'Tower A - North Façade Scaffolding',
    severity: 'medium',
    category: 'Scaffolding Defect',
    description: 'During morning pre-shift audit, safety officer noticed two loose swivel couplers on vertical standards at 16th floor landing platform.',
    reportedBy: 'Mohan Lal (EHS Officer)',
    status: 'closed',
    correctiveAction: 'Immediate work stop issued on bay 3. Scaffolding team re-torqued all clamps to 50 Nm and tagged green certified.'
  },
  {
    id: 'EHS-002',
    projectId: 'PRJ-001',
    date: '2025-02-08',
    title: 'Subcontractor Labour Working Without Safety Goggles',
    location: 'Basement 1 - Chipping & Rebar Grinding Bay',
    severity: 'low',
    category: 'PPE Non-compliance',
    description: 'Two helper workers were performing angle grinding without polycarbonate eye protection.',
    reportedBy: 'Mohan Lal (EHS Officer)',
    status: 'closed',
    correctiveAction: 'Issued verbal warning and provided ANSI Z87 approved safety goggles immediately. 15-minute eye safety refresher conducted.'
  },
  {
    id: 'EHS-003',
    projectId: 'PRJ-001',
    date: '2025-02-14',
    title: 'Uncovered Floor Penetration Opening (Core Cut)',
    location: '15th Floor Slab - Shaft C Cutout',
    severity: 'high',
    category: 'Fall Hazard',
    description: 'A 400mm x 400mm MEP duct penetration was left uncovered without toe-boards or caution barricading.',
    reportedBy: 'Er. Rajesh V. Sharma',
    status: 'action_taken',
    correctiveAction: 'Secured heavy 20mm plywood cover with bold red stencil "HOLE - DO NOT REMOVE" and yellow caution perimeter tape.'
  }
];

export const INITIAL_QUALITY_CHECKS: QualityCheckItem[] = [
  {
    id: 'QC-001',
    projectId: 'PRJ-001',
    testName: 'M35 Grade Concrete Slump Cone Test',
    phase: 'Superstructure & RCC Framing',
    date: '2025-02-12',
    location: 'Batch #4 Transit Mixer TM-07 Pouring 16th Floor Wall',
    inspectorName: 'Er. Rajesh V. Sharma (Civil QA)',
    specStandard: 'IS 456 / IS 1199: 110mm to 130mm Slump',
    measuredValue: '118 mm (True Slump)',
    result: 'Pass',
    notes: 'Workability verified acceptable for pumping. 6 cube test specimens cast for 7-day and 28-day curing tests.'
  },
  {
    id: 'QC-002',
    projectId: 'PRJ-001',
    testName: '28-Day Concrete Cube Compressive Strength Test (14th Floor Slab)',
    phase: 'Superstructure & RCC Framing',
    date: '2025-02-10',
    location: 'NABL Certified Site Testing Lab',
    inspectorName: 'Er. Ananya Sengupta',
    specStandard: 'IS 516: Min 35.0 N/mm² for M35 Grade',
    measuredValue: '39.8 N/mm² (Average of 3 Cubes)',
    result: 'Pass',
    notes: 'Exceeds target characteristic compressive strength by 13.7%. Deshuttering props cleared for safe removal.'
  },
  {
    id: 'QC-003',
    projectId: 'PRJ-001',
    testName: 'TMT 25mm Rebar Tensile & Bend/Rebend Test',
    phase: 'Superstructure & RCC Framing',
    date: '2025-02-06',
    location: 'Yard Batch Consignment Mill Test Report Verification',
    inspectorName: 'Er. Rajesh V. Sharma',
    specStandard: 'IS 1786: Fe 550D (Yield > 550 MPa, Elongation > 14.5%)',
    measuredValue: 'Yield: 578 MPa, Elongation: 17.2%',
    result: 'Pass',
    notes: 'Complies with earthquake ductility criteria for seismic Zone II.'
  },
  {
    id: 'QC-004',
    projectId: 'PRJ-001',
    testName: 'Plumbing Core Water Ponding Leakage Test (8th Floor Toilets)',
    phase: 'MEP & Utilities',
    date: '2025-02-11',
    location: 'Flats 801 to 804 Sunken Slabs',
    inspectorName: 'Ramesh Babu (Supervisor)',
    specStandard: '72-Hour Standing Water Test (Zero Dampness on Soffit)',
    measuredValue: 'Water level constant, zero seepage detected underneath',
    result: 'Pass',
    notes: 'Signed off for tile screed and polyurethane waterproofing protective coat.'
  }
];

export const INITIAL_PHOTOS: SitePhotograph[] = [
  {
    id: 'PHT-01',
    projectId: 'PRJ-001',
    date: '2025-02-14',
    title: '17th Floor Slab Rebar Tying & Beam Bottom Formwork',
    phase: 'Superstructure & RCC Framing',
    location: 'Tower A - Upper Deck Level 17',
    imageUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1200&q=80',
    capturedBy: 'Ramesh Babu (Supervisor)',
    caption: 'TMT rebar grid layout in progress. Shuttering checked with laser level before electrical box placements.',
    category: 'Progress'
  },
  {
    id: 'PHT-02',
    projectId: 'PRJ-001',
    date: '2025-02-13',
    title: 'Aerial Drone Survey - Tower Core Verticality & Surroundings',
    phase: 'Superstructure & RCC Framing',
    location: 'Project Perimeter - West View',
    imageUrl: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
    capturedBy: 'AeroSky Drone Mapping',
    caption: 'Bi-weekly photogrammetry scan confirming vertical plum line plumbness within ±4mm variance.',
    category: 'Aerial Drone'
  },
  {
    id: 'PHT-03',
    projectId: 'PRJ-001',
    date: '2025-02-12',
    title: 'Potain Tower Crane Jib Operation & Material Hoisting',
    phase: 'Superstructure & RCC Framing',
    location: 'Central Crane Bay TC-01',
    imageUrl: 'https://images.unsplash.com/photo-1590496793929-36417d3117de?auto=format&fit=crop&w=1200&q=80',
    capturedBy: 'Mohan Lal (EHS Officer)',
    caption: 'Crane hoist lift of rebar cages with banksman signaling from level 17 staging area.',
    category: 'Structural'
  },
  {
    id: 'PHT-04',
    projectId: 'PRJ-001',
    date: '2025-02-10',
    title: 'AAC Block Masonry Workmanship Inspection',
    phase: 'Masonry & Plastering',
    location: 'Floor 10 East Corridor',
    imageUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80',
    capturedBy: 'Er. Rajesh V. Sharma',
    caption: 'Bed joint alignment checking with aluminum spirit level. Mortar bond clean and uniform.',
    category: 'Quality'
  },
  {
    id: 'PHT-05',
    projectId: 'PRJ-001',
    date: '2025-02-05',
    title: 'Basement 1 Electrical Conduit Distribution Trunking',
    phase: 'MEP & Utilities',
    location: 'Basement 1 Main Electrical Switchgear Room',
    imageUrl: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=1200&q=80',
    capturedBy: 'Suresh Kumar (MEP)',
    caption: 'Cable tray suspended racks and earth pit busbar installation completed.',
    category: 'Progress'
  }
];

export const INITIAL_DOCUMENTS: ProjectDocument[] = [
  {
    id: 'DOC-101',
    projectId: 'PRJ-001',
    title: 'Architectural Working Drawings - Floor 15 to 24 General Layout',
    category: 'Architectural Blueprint',
    version: 'Rev 3.2',
    uploadedDate: '2025-01-20',
    fileSize: '18.4 MB',
    fileType: 'PDF',
    approvedBy: 'Ar. Sanjay Menon (Principal Architect)',
    status: 'Approved For Construction (AFC)'
  },
  {
    id: 'DOC-102',
    projectId: 'PRJ-001',
    title: 'Structural Engineering GFC Drawings - Slab & Shear Wall Details',
    category: 'Structural Drawings',
    version: 'Rev 4.0',
    uploadedDate: '2025-02-02',
    fileSize: '34.2 MB',
    fileType: 'DWG',
    approvedBy: 'Er. K. R. Nambiar (Chief Structural Consultant)',
    status: 'Approved For Construction (AFC)'
  },
  {
    id: 'DOC-103',
    projectId: 'PRJ-001',
    title: 'MEP Coordinated BIM Clash Detection Report & Services Layout',
    category: 'MEP Services',
    version: 'Rev 2.1',
    uploadedDate: '2025-01-28',
    fileSize: '12.6 MB',
    fileType: 'PDF',
    approvedBy: 'AquaTech & ElectroSpark Engineering',
    status: 'Approved For Construction (AFC)'
  },
  {
    id: 'DOC-104',
    projectId: 'PRJ-001',
    title: 'Karnataka State Pollution Control Board (KSPCB) Environmental Clearance',
    category: 'Govt & Environmental Sanction',
    version: 'Final NOC',
    uploadedDate: '2024-02-14',
    fileSize: '4.8 MB',
    fileType: 'PDF',
    approvedBy: 'Member Secretary, KSPCB',
    status: 'Approved For Construction (AFC)'
  },
  {
    id: 'DOC-105',
    projectId: 'PRJ-001',
    title: 'Bill of Quantities (BOQ) & Civil Work Schedule of Rates',
    category: 'Contract & BOQ',
    version: 'Version 1.4',
    uploadedDate: '2024-03-01',
    fileSize: '6.2 MB',
    fileType: 'XLSX',
    approvedBy: 'Commercial Quantity Surveying Team',
    status: 'Approved For Construction (AFC)'
  }
];

export const INITIAL_STAKEHOLDERS: Stakeholder[] = [
  {
    id: 'STK-01',
    name: 'Vikramaditya Singhania',
    role: 'owner',
    designation: 'Managing Director & Investor',
    company: 'Skyline Urban Infra Developers Ltd.',
    email: 'vikram.singhania@skylineurban.com',
    phone: '+91 98440 55100',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    projectsAssigned: ['PRJ-001', 'PRJ-002']
  },
  {
    id: 'STK-02',
    name: 'Er. Rajesh V. Sharma (PMP)',
    role: 'project_manager',
    designation: 'General Manager - Construction Projects',
    company: 'Apex Project Management Consultants',
    email: 'rajesh.sharma@apexpmc.in',
    phone: '+91 98451 77201',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    projectsAssigned: ['PRJ-001']
  },
  {
    id: 'STK-03',
    name: 'Er. Ananya Sengupta',
    role: 'civil_engineer',
    designation: 'Senior Structural Engineer',
    company: 'Matrix Structural Consultants',
    email: 'ananya.sengupta@matrixstruct.com',
    phone: '+91 98452 33402',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    projectsAssigned: ['PRJ-001', 'PRJ-002']
  },
  {
    id: 'STK-04',
    name: 'Ramesh Babu',
    role: 'site_supervisor',
    designation: 'Chief Site Execution In-charge',
    company: 'Apex Project Management Consultants',
    email: 'ramesh.babu@apexsite.in',
    phone: '+91 98453 99803',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    projectsAssigned: ['PRJ-001']
  },
  {
    id: 'STK-05',
    name: 'Balaji Venkat',
    role: 'contractor',
    designation: 'Managing Partner',
    company: 'Sri Balaji Civil Works & Contractors',
    email: 'balaji@balajicivil.in',
    phone: '+91 98454 11204',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80',
    projectsAssigned: ['PRJ-001']
  },
  {
    id: 'STK-06',
    name: 'Deepak Agrawal',
    role: 'supplier',
    designation: 'Key Account Manager - Southern Region',
    company: 'Tata Steel & UltraTech Direct Supply',
    email: 'deepak.agrawal@tatabuildsupply.com',
    phone: '+91 98455 66705',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
    projectsAssigned: ['PRJ-001', 'PRJ-002', 'PRJ-003']
  },
  {
    id: 'STK-07',
    name: 'Mohan Lal (NEBOSH IGC)',
    role: 'safety_officer',
    designation: 'Health, Safety & Environment (EHS) Lead',
    company: 'SafeGuard Industrial Solutions',
    email: 'mohan.lal@safeguard-ehs.org',
    phone: '+91 98456 22306',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    projectsAssigned: ['PRJ-001']
  },
  {
    id: 'STK-08',
    name: 'Kiran Kumar',
    role: 'worker',
    designation: 'Senior Master Mason (Skilled Trade)',
    company: 'Sri Balaji Civil Works & Contractors',
    email: 'worker@balajicivil.in',
    phone: '+91 98457 44507',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
    projectsAssigned: ['PRJ-001']
  }
];
