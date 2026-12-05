// Type definitions for SmartBuild Construction Management System

export type UserRole = 
  | 'owner'            // Building Owner / Client
  | 'project_manager'  // Project Manager
  | 'civil_engineer'   // Civil Engineer / Architect
  | 'site_supervisor'  // Site Supervisor / Foreman
  | 'contractor'       // Contractor / Subcontractor
  | 'supplier'         // Material Supplier
  | 'safety_officer'   // Quality & Safety (EHS) Officer
  | 'worker';          // Construction Site Worker / Skilled Trade

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  company?: string;
  avatar?: string;
  designation?: string;
  phone?: string;
  isDemo?: boolean;
  demoPassword?: string;
  trade?: LabourTrade;
  dailyWageRate?: number;
  assignedArea?: string;
  approvalStatus?: 'approved' | 'pending' | 'rejected';
}

export type PermissionAction = 
  | 'manage_projects'       // Create/edit project details & budgets
  | 'approve_milestones'     // Sign off and approve milestone completions
  | 'manage_tasks'          // Full create, reassign, delete tasks
  | 'update_task_progress'  // Advance progress %, log hours on tasks
  | 'create_dpr'            // Submit and edit daily progress reports
  | 'approve_dpr'           // Manager sign-off on DPR
  | 'manage_labour'         // Mark attendance & overtime
  | 'approve_workers'       // PM approval for newly registered workers
  | 'manage_wages'          // Modify wage rates & payroll
  | 'manage_inventory'      // Add material SKUs, stock levels
  | 'request_materials'     // Raise material requisitions
  | 'dispatch_materials'    // Supplier dispatch & delivery notes
  | 'approve_materials'     // PM approval for purchase orders
  | 'manage_finances'       // View and log expense vouchers
  | 'approve_expenses'      // Authorize and sign off expense payments
  | 'manage_safety'         // Report incidents and close hazards
  | 'conduct_qa_qc'         // Perform and certify lab quality tests
  | 'manage_blueprints';    // Upload and revise CAD/AFC drawings

export interface RoleConfig {
  id: UserRole;
  name: string;
  badge: string;
  description: string;
  color: string;
  permissions: PermissionAction[];
}

export type ProjectPhase = 
  | 'Excavation & Earthwork'
  | 'Substructure & Foundation'
  | 'Superstructure & RCC Framing'
  | 'MEP & Utilities'
  | 'Masonry & Plastering'
  | 'Interior & Finishing'
  | 'Quality Audit & Handover';

export interface Milestone {
  id: string;
  title: string;
  phase: ProjectPhase;
  targetDate: string;
  completedDate?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'delayed';
  progress: number; // 0-100
  budget: number;
  actualCost: number;
}

export interface Project {
  id: string;
  name: string;
  code: string;
  type: 'Residential High-Rise' | 'Commercial Office Complex' | 'Infrastructure' | 'Industrial Plant' | 'Institutional';
  location: string;
  client: string;
  projectManager: string;
  startDate: string;
  estimatedEndDate: string;
  totalBudget: number;
  spentBudget: number;
  overallProgress: number; // 0-100
  status: 'Active' | 'On Track' | 'Delayed' | 'Planning' | 'Completed';
  currentPhase: ProjectPhase;
  siteArea: string; // e.g. "125,000 sq.ft"
  floors: string; // e.g. "G + 24 Floors"
  coverImage: string;
  description: string;
  milestones: Milestone[];
}

export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low';
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'completed';

export interface ConstructionTask {
  id: string;
  projectId: string;
  title: string;
  description: string;
  phase: ProjectPhase;
  assignedTo: string;
  assignedRole: UserRole;
  priority: TaskPriority;
  status: TaskStatus;
  startDate: string;
  dueDate: string;
  progress: number; // 0-100
  locationOnSite: string; // e.g. "Tower A, 14th Floor Slab"
  estimatedHours: number;
  loggedHours: number;
  dependencies?: string[];
  tags: string[];
}

export interface DailyProgressReport {
  id: string;
  projectId: string;
  date: string;
  supervisorName: string;
  weather: {
    condition: 'Sunny' | 'Partly Cloudy' | 'Rainy' | 'Windy' | 'Humid';
    temp: string;
    impactOnWork: 'None' | 'Minor Delay' | 'Concrete Pour Postponed';
  };
  workCompletedToday: string[];
  workPlannedTomorrow: string[];
  roadblocks: string[];
  totalWorkforceOnSite: number;
  machineryDeployed: {
    equipment: string;
    quantity: number;
    hoursOperated: number;
    status: 'Operational' | 'Idle' | 'Under Maintenance';
  }[];
  photos: string[];
  supervisorSignOff: boolean;
  status: 'draft' | 'submitted' | 'approved';
  approvedBy?: string;
  approvalDate?: string;
  managerNotes?: string;
}

export type LabourTrade = 
  | 'Mason'
  | 'Carpenter / Shuttering'
  | 'Steel Fixer / Barbender'
  | 'Electrician'
  | 'Plumber & Pipe Fitter'
  | 'Painter & Finisher'
  | 'Heavy Machine Operator'
  | 'General Labour / Helper'
  | 'Site Welder';

export interface LabourRecord {
  id: string;
  name: string;
  trade: LabourTrade;
  contractorName: string;
  contactNumber: string;
  dailyWageRate: number; // in INR/USD
  status: 'present' | 'absent' | 'half_day' | 'overtime';
  shiftHours: number;
  overtimeHours: number;
  assignedArea: string;
  safetyBriefingAttended: boolean;
}

export interface WorkerRegistrationRequest {
  id: string;
  uid?: string;
  name: string;
  email: string;
  trade: LabourTrade;
  contractorName: string;
  contactNumber: string;
  dailyWageRate: number;
  assignedArea: string;
  requestedDate: string;
  source: 'self_registration' | 'site_supervisor';
  requestedBy?: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedDate?: string;
  rejectionReason?: string;
}

export interface MaterialItem {
  id: string;
  projectId: string;
  name: string;
  category: 'Cement' | 'Steel & Rebars' | 'Aggregates & Sand' | 'Bricks & AAC Blocks' | 'Concrete' | 'Finishes & Tiles' | 'Plumbing & Electrical';
  unit: 'Bags' | 'Metric Tons' | 'Cu. Meters (m³)' | 'Cu. Feet (cft)' | 'Pieces' | 'Sq. Meters' | 'Litres';
  currentStock: number;
  minimumThreshold: number;
  unitPrice: number;
  supplierName: string;
  locationStorage: string; // e.g. "Shed B, Yard 1"
  lastRestockedDate: string;
  status: 'in_stock' | 'low_stock' | 'critical' | 'ordered';
}

export interface MaterialRequisition {
  id: string;
  projectId: string;
  materialName: string;
  quantityRequested: number;
  unit: string;
  requestedBy: string;
  requestDate: string;
  requiredByDate: string;
  urgency: 'routine' | 'urgent' | 'critical';
  status: 'pending' | 'approved' | 'dispatched' | 'received';
  notes: string;
  vehicleNumber?: string;
  deliveryChallanNo?: string;
  dispatchedDate?: string;
  receivedDate?: string;
}

export type ExpenseCategory = 
  | 'Labour Wages'
  | 'Materials & Supplies'
  | 'Machinery & Equipment Rental'
  | 'Subcontractor Billing'
  | 'Safety & PPE Equipment'
  | 'Municipal Permits & Inspections'
  | 'Site Overheads & Utilities';

export interface ExpenseRecord {
  id: string;
  projectId: string;
  date: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  invoiceNo: string;
  vendorOrPayee: string;
  paymentStatus: 'paid' | 'pending' | 'under_review';
  approvedBy?: string;
  receiptUrl?: string;
}

export interface SafetyIncident {
  id: string;
  projectId: string;
  date: string;
  title: string;
  location: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'Near Miss' | 'PPE Non-compliance' | 'Fall Hazard' | 'Electrical Hazard' | 'Scaffolding Defect' | 'First Aid Case';
  description: string;
  reportedBy: string;
  status: 'open' | 'investigating' | 'action_taken' | 'closed';
  correctiveAction: string;
}

export interface QualityCheckItem {
  id: string;
  projectId: string;
  testName: string; // e.g. "M30 Concrete Slump Cone Test"
  phase: ProjectPhase;
  date: string;
  location: string;
  inspectorName: string;
  specStandard: string; // e.g. "IS 456 / IS 1199: Slump 100-125mm"
  measuredValue: string; // e.g. "115 mm"
  result: 'Pass' | 'Fail' | 'Conditional Approval';
  notes: string;
}

export interface SitePhotograph {
  id: string;
  projectId: string;
  date: string;
  title: string;
  phase: ProjectPhase;
  location: string;
  imageUrl: string;
  capturedBy: string;
  caption: string;
  category: 'Progress' | 'Structural' | 'Quality' | 'Safety' | 'Aerial Drone';
  isComparisonBeforeAfter?: boolean;
  afterImageUrl?: string;
}

export interface ProjectDocument {
  id: string;
  projectId: string;
  title: string;
  category: 'Architectural Blueprint' | 'Structural Drawings' | 'MEP Services' | 'Soil & Foundation Test' | 'Govt & Environmental Sanction' | 'Contract & BOQ';
  version: string;
  uploadedDate: string;
  fileSize: string;
  fileType: 'PDF' | 'DWG' | 'DOCX' | 'XLSX';
  approvedBy: string;
  status: 'Approved For Construction (AFC)' | 'Under Revision' | 'Preliminary Draft';
  downloadUrl?: string;
}

export interface Stakeholder {
  id: string;
  name: string;
  role: UserRole;
  designation: string;
  company: string;
  email: string;
  phone: string;
  avatar: string;
  projectsAssigned: string[];
}
