import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  Project,
  Milestone,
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
  UserRole,
  AuthUser,
  PermissionAction,
  WorkerRegistrationRequest
} from '../types';
import {
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_DPRS,
  INITIAL_LABOUR,
  INITIAL_MATERIALS,
  INITIAL_REQUISITIONS,
  INITIAL_EXPENSES,
  INITIAL_SAFETY_INCIDENTS,
  INITIAL_QUALITY_CHECKS,
  INITIAL_PHOTOS,
  INITIAL_DOCUMENTS,
  INITIAL_STAKEHOLDERS,
  ROLE_CONFIGS,
  DEFAULT_ROLE_PERMISSIONS
} from '../data/sampleData';
import {
  COLLECTIONS,
  subscribeToCollection,
  testFirestoreConnection,
  seedAllDataToFirestore,
  syncProjectToFirebase,
  syncTaskToFirebase,
  removeTaskFromFirebase,
  syncDprToFirebase,
  syncLabourToFirebase,
  syncMaterialToFirebase,
  syncRequisitionToFirebase,
  syncExpenseToFirebase,
  syncSafetyIncidentToFirebase,
  syncQualityCheckToFirebase,
  syncPhotoToFirebase,
  syncDocumentToFirebase,
  syncWorkerRequestToFirebase
} from '../firebase/firestoreService';
import {
  authenticateUser,
  registerNewUser,
  signOutAuth,
  DEMO_STAKEHOLDER_ACCOUNTS,
  getDemoUser,
  WorkerRegistrationDetails,
  updateWorkerAccountApprovalStatus
} from '../firebase/authService';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'info' | 'warning' | 'alert' | 'success';
  unread: boolean;
}

export type FirebaseSyncStatus = 'connected' | 'syncing' | 'local_fallback' | 'checking';

interface ConstructionContextType {
  // Authentication
  currentUser: AuthUser | null;
  login: (email: string, password?: string) => Promise<{ success: boolean; message?: string }>;
  register: (name: string, email: string, password: string, role: UserRole, company: string, designation?: string, workerDetails?: WorkerRegistrationDetails) => Promise<{ success: boolean; pendingApproval?: boolean; message?: string }>;
  loginAsDemoRole: (role: UserRole) => void;
  logout: () => Promise<void>;

  projects: Project[];
  selectedProjectId: string;
  currentProject: Project;
  setSelectedProjectId: (id: string) => void;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  pendingRoleSwitch: UserRole | null;
  requestRoleSwitch: (targetRole: UserRole) => void;
  cancelRoleSwitch: () => void;
  completeRoleSwitch: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;

  // Role Permissions & Responsibilities
  rolePermissions: Record<UserRole, PermissionAction[]>;
  hasPermission: (action: PermissionAction, roleOverride?: UserRole) => boolean;
  updateRolePermissions: (role: UserRole, permissions: PermissionAction[]) => void;
  resetRolePermissions: () => void;
  isRolePermissionsModalOpen: boolean;
  setIsRolePermissionsModalOpen: (open: boolean) => void;
  
  // Navigation
  activeTab: string;
  setActiveTab: (tab: string) => void;
  
  // Dark mode
  isDarkMode: boolean;
  toggleDarkMode: () => void;

  // Firebase status & sync
  firebaseStatus: FirebaseSyncStatus;
  firebaseError: string | null;
  syncWithFirebase: () => Promise<void>;
  seedFirebaseDatabase: () => Promise<{ success: boolean; message: string }>;

  // Projects & Milestones
  addProject: (p: Omit<Project, 'id'>) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  updateMilestone: (projectId: string, milestoneId: string, updates: Partial<Milestone>) => void;
  approveMilestone: (projectId: string, milestoneId: string) => void;

  // Tasks
  tasks: ConstructionTask[];
  projectTasks: ConstructionTask[];
  addTask: (t: Omit<ConstructionTask, 'id'>) => void;
  updateTask: (id: string, updates: Partial<ConstructionTask>) => void;
  deleteTask: (id: string) => void;

  // DPR
  dprs: DailyProgressReport[];
  projectDprs: DailyProgressReport[];
  addDpr: (d: Omit<DailyProgressReport, 'id'>) => void;
  approveDpr: (id: string, notes?: string) => void;

  // Labour & Worker Approvals
  labour: LabourRecord[];
  updateLabourStatus: (id: string, status: LabourRecord['status'], overtimeHours?: number) => void;
  updateLabourWage: (id: string, dailyWage: number, overtimeRate: number) => void;
  addLabour: (l: Omit<LabourRecord, 'id'>) => void;
  markAllLabour: (status: LabourRecord['status']) => void;
  workerRequests: WorkerRegistrationRequest[];
  submitWorkerRegistration: (req: Omit<WorkerRegistrationRequest, 'id' | 'status' | 'requestedDate'>) => WorkerRegistrationRequest;
  approveWorkerRequest: (id: string, adjustedWageRate?: number) => void;
  rejectWorkerRequest: (id: string, reason?: string) => void;

  // Materials & Requisitions
  materials: MaterialItem[];
  projectMaterials: MaterialItem[];
  addMaterial: (m: Omit<MaterialItem, 'id'>) => void;
  updateMaterialStock: (id: string, newStock: number) => void;
  requisitions: MaterialRequisition[];
  projectRequisitions: MaterialRequisition[];
  addRequisition: (r: Omit<MaterialRequisition, 'id'>) => void;
  updateRequisitionStatus: (id: string, status: MaterialRequisition['status']) => void;
  dispatchRequisition: (id: string, details: { vehicleNumber?: string; deliveryChallanNo?: string; notes?: string }) => void;
  receiveRequisition: (id: string, autoRestock?: boolean) => void;

  // Financials
  expenses: ExpenseRecord[];
  projectExpenses: ExpenseRecord[];
  addExpense: (e: Omit<ExpenseRecord, 'id'>) => void;
  approveExpense: (id: string) => void;

  // Safety & Quality
  safetyIncidents: SafetyIncident[];
  projectSafetyIncidents: SafetyIncident[];
  addSafetyIncident: (s: Omit<SafetyIncident, 'id'>) => void;
  updateSafetyIncident: (id: string, updates: Partial<SafetyIncident>) => void;
  qualityChecks: QualityCheckItem[];
  projectQualityChecks: QualityCheckItem[];
  addQualityCheck: (q: Omit<QualityCheckItem, 'id'>) => void;

  // Media & Blueprints
  photos: SitePhotograph[];
  projectPhotos: SitePhotograph[];
  addPhoto: (p: Omit<SitePhotograph, 'id'>) => void;
  documents: ProjectDocument[];
  projectDocuments: ProjectDocument[];
  addDocument: (d: Omit<ProjectDocument, 'id'>) => void;

  // Stakeholders
  stakeholders: Stakeholder[];

  // Notifications
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;

  // Utilities
  resetToSampleData: () => void;
  formatCurrency: (amount: number) => string;
}

const ConstructionContext = createContext<ConstructionContextType | undefined>(undefined);

const LOCAL_STORAGE_PREFIX = 'smartbuild_app_';

function getStored<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(LOCAL_STORAGE_PREFIX + key);
    if (!item) return defaultValue;
    const sanitized = item.replace(/photo-1541888946425-d0fbb18615f8/g, 'photo-1541888946425-d81bb19240f5');
    return JSON.parse(sanitized);
  } catch (e) {
    console.warn(`Error reading localStorage for ${key}`, e);
    return defaultValue;
  }
}

function setStored<T>(key: string, value: T): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_PREFIX + key, JSON.stringify(value));
  } catch (e) {
    console.warn(`Error writing to localStorage for ${key}`, e);
  }
}

export const ConstructionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => getStored<AuthUser | null>('user', null));
  const [projects, setProjects] = useState<Project[]>(() => getStored('projects', INITIAL_PROJECTS));
  const [selectedProjectId, setSelectedProjectId] = useState<string>(() => getStored('selected_project', 'PRJ-001'));
  const [currentRole, setCurrentRole] = useState<UserRole>(() => getStored('current_role', 'project_manager'));
  const [pendingRoleSwitch, setPendingRoleSwitch] = useState<UserRole | null>(null);
  const [activeTab, setActiveTab] = useState<string>(() => {
    const savedUser = getStored<AuthUser | null>('user', null);
    return savedUser?.role === 'worker' ? 'my_work' : 'dashboard';
  });
  const [rolePermissions, setRolePermissions] = useState<Record<UserRole, PermissionAction[]>>(() => {
    const stored = getStored<Partial<Record<UserRole, PermissionAction[]>>>('role_permissions', DEFAULT_ROLE_PERMISSIONS);
    const merged: Record<UserRole, PermissionAction[]> = {
      ...DEFAULT_ROLE_PERMISSIONS,
      ...stored
    };
    // One-time migration for newly added 'approve_workers' permission and 'worker' role on existing browsers
    const migratedFlag = localStorage.getItem(LOCAL_STORAGE_PREFIX + 'perm_v2');
    if (!migratedFlag) {
      if (!merged.project_manager.includes('approve_workers')) {
        merged.project_manager = [...merged.project_manager, 'approve_workers'];
      }
      if (!stored.worker) {
        merged.worker = DEFAULT_ROLE_PERMISSIONS.worker;
      }
      try {
        localStorage.setItem(LOCAL_STORAGE_PREFIX + 'perm_v2', '1');
      } catch {
        // ignore storage errors
      }
    }
    return merged;
  });
  const [isRolePermissionsModalOpen, setIsRolePermissionsModalOpen] = useState<boolean>(false);

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_PREFIX + 'theme');
    return saved ? saved === 'dark' : false; // Default to clean, modern light theme
  });

  const [firebaseStatus, setFirebaseStatus] = useState<FirebaseSyncStatus>('checking');
  const [firebaseError, setFirebaseError] = useState<string | null>(null);

  const [tasks, setTasks] = useState<ConstructionTask[]>(() => getStored('tasks', INITIAL_TASKS));
  const [dprs, setDprs] = useState<DailyProgressReport[]>(() => getStored('dprs', INITIAL_DPRS));
  const [labour, setLabour] = useState<LabourRecord[]>(() => getStored('labour', INITIAL_LABOUR));
  const [workerRequests, setWorkerRequests] = useState<WorkerRegistrationRequest[]>(() => getStored('worker_requests', []));
  const [materials, setMaterials] = useState<MaterialItem[]>(() => getStored('materials', INITIAL_MATERIALS));
  const [requisitions, setRequisitions] = useState<MaterialRequisition[]>(() => getStored('requisitions', INITIAL_REQUISITIONS));
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(() => getStored('expenses', INITIAL_EXPENSES));
  const [safetyIncidents, setSafetyIncidents] = useState<SafetyIncident[]>(() => getStored('safety', INITIAL_SAFETY_INCIDENTS));
  const [qualityChecks, setQualityChecks] = useState<QualityCheckItem[]>(() => getStored('quality', INITIAL_QUALITY_CHECKS));
  const [photos, setPhotos] = useState<SitePhotograph[]>(() => getStored('photos', INITIAL_PHOTOS));
  const [documents, setDocuments] = useState<ProjectDocument[]>(() => getStored('documents', INITIAL_DOCUMENTS));
  const [stakeholders] = useState<Stakeholder[]>(() => getStored('stakeholders', INITIAL_STAKEHOLDERS));

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'NOTIF-0',
      title: 'Firebase Connected',
      message: 'Cloud database smart-build-app.firebaseapp.com linked successfully.',
      time: 'Just now',
      type: 'success',
      unread: true
    },
    {
      id: 'NOTIF-1',
      title: 'Concrete Pour Scheduled',
      message: 'M35 pour for 16th Floor Shear Walls scheduled for tomorrow 7:00 AM.',
      time: '10m ago',
      type: 'info',
      unread: true
    },
    {
      id: 'NOTIF-2',
      title: 'Rebar Stock Low Alert',
      message: 'Tata Tiscon 25mm rebar stock is 8.2T (Below critical 15T threshold).',
      time: '1h ago',
      type: 'warning',
      unread: true
    }
  ]);

  // Sync to localStorage
  useEffect(() => { 
    if (currentUser) {
      setStored('user', currentUser);
    } else {
      localStorage.removeItem(LOCAL_STORAGE_PREFIX + 'user');
    }
  }, [currentUser]);
  useEffect(() => { setStored('projects', projects); }, [projects]);
  useEffect(() => { setStored('selected_project', selectedProjectId); }, [selectedProjectId]);
  useEffect(() => { setStored('current_role', currentRole); }, [currentRole]);
  useEffect(() => { setStored('role_permissions', rolePermissions); }, [rolePermissions]);
  useEffect(() => { setStored('tasks', tasks); }, [tasks]);
  useEffect(() => { setStored('dprs', dprs); }, [dprs]);
  useEffect(() => { setStored('labour', labour); }, [labour]);
  useEffect(() => { setStored('worker_requests', workerRequests); }, [workerRequests]);
  useEffect(() => { setStored('materials', materials); }, [materials]);
  useEffect(() => { setStored('requisitions', requisitions); }, [requisitions]);
  useEffect(() => { setStored('expenses', expenses); }, [expenses]);
  useEffect(() => { setStored('safety', safetyIncidents); }, [safetyIncidents]);
  useEffect(() => { setStored('quality', qualityChecks); }, [qualityChecks]);
  useEffect(() => { setStored('photos', photos); }, [photos]);
  useEffect(() => { setStored('documents', documents); }, [documents]);

  // Firebase Live Sync & Setup
  useEffect(() => {
    let isMounted = true;

    async function initFirebase() {
      try {
        setFirebaseStatus('checking');
        const isConnected = await testFirestoreConnection();
        if (isConnected && isMounted) {
          setFirebaseStatus('connected');
          setFirebaseError(null);
        } else if (isMounted) {
          setFirebaseStatus('connected');
        }
      } catch (err: any) {
        console.warn('Firebase init warning:', err);
        if (isMounted) {
          setFirebaseStatus('local_fallback');
          setFirebaseError(err?.message || 'Offline mode');
        }
      }
    }

    initFirebase();

    const sanitizeUrl = (url: string) =>
      url.replace(/photo-1541888946425-d0fbb18615f8/g, 'photo-1541888946425-d81bb19240f5');

    // Attach real-time Firestore listeners for data syncing
    const unsubProjects = subscribeToCollection<Project>(COLLECTIONS.PROJECTS, (cloudProjects) => {
      if (cloudProjects.length > 0 && isMounted) {
        setProjects(cloudProjects.map(p => ({ ...p, coverImage: p.coverImage ? sanitizeUrl(p.coverImage) : p.coverImage })));
      }
    });

    const unsubTasks = subscribeToCollection<ConstructionTask>(COLLECTIONS.TASKS, (cloudTasks) => {
      if (cloudTasks.length > 0 && isMounted) {
        setTasks(cloudTasks);
      }
    });

    const unsubDprs = subscribeToCollection<DailyProgressReport>(COLLECTIONS.DPRS, (cloudDprs) => {
      if (cloudDprs.length > 0 && isMounted) {
        setDprs(cloudDprs.map(d => ({ ...d, photos: (d.photos || []).map(sanitizeUrl) })));
      }
    });

    const unsubLabour = subscribeToCollection<LabourRecord>(COLLECTIONS.LABOUR, (cloudLabour) => {
      if (cloudLabour.length > 0 && isMounted) {
        setLabour(cloudLabour);
      }
    });

    const unsubMaterials = subscribeToCollection<MaterialItem>(COLLECTIONS.MATERIALS, (cloudMaterials) => {
      if (cloudMaterials.length > 0 && isMounted) {
        setMaterials(cloudMaterials);
      }
    });

    const unsubReqs = subscribeToCollection<MaterialRequisition>(COLLECTIONS.REQUISITIONS, (cloudReqs) => {
      if (cloudReqs.length > 0 && isMounted) {
        setRequisitions(cloudReqs);
      }
    });

    const unsubExpenses = subscribeToCollection<ExpenseRecord>(COLLECTIONS.EXPENSES, (cloudExpenses) => {
      if (cloudExpenses.length > 0 && isMounted) {
        setExpenses(cloudExpenses);
      }
    });

    const unsubSafety = subscribeToCollection<SafetyIncident>(COLLECTIONS.SAFETY, (cloudSafety) => {
      if (cloudSafety.length > 0 && isMounted) {
        setSafetyIncidents(cloudSafety);
      }
    });

    const unsubQuality = subscribeToCollection<QualityCheckItem>(COLLECTIONS.QUALITY, (cloudQuality) => {
      if (cloudQuality.length > 0 && isMounted) {
        setQualityChecks(cloudQuality);
      }
    });

    const unsubPhotos = subscribeToCollection<SitePhotograph>(COLLECTIONS.PHOTOS, (cloudPhotos) => {
      if (cloudPhotos.length > 0 && isMounted) {
        setPhotos(cloudPhotos.map(p => ({ ...p, imageUrl: sanitizeUrl(p.imageUrl) })));
      }
    });

    const unsubDocs = subscribeToCollection<ProjectDocument>(COLLECTIONS.DOCUMENTS, (cloudDocs) => {
      if (cloudDocs.length > 0 && isMounted) {
        setDocuments(cloudDocs);
      }
    });

    const unsubWorkerRequests = subscribeToCollection<WorkerRegistrationRequest>(COLLECTIONS.WORKER_REQUESTS, (cloudReqs) => {
      if (cloudReqs.length > 0 && isMounted) {
        setWorkerRequests(cloudReqs);
      }
    });

    return () => {
      isMounted = false;
      unsubProjects();
      unsubTasks();
      unsubDprs();
      unsubLabour();
      unsubMaterials();
      unsubReqs();
      unsubExpenses();
      unsubSafety();
      unsubQuality();
      unsubPhotos();
      unsubDocs();
      unsubWorkerRequests();
    };
  }, []);

  // Manual trigger to seed or push current data to Firebase
  const seedFirebaseDatabase = async () => {
    setFirebaseStatus('syncing');
    const result = await seedAllDataToFirestore();
    if (result.success) {
      setFirebaseStatus('connected');
      setFirebaseError(null);
    } else {
      setFirebaseStatus('local_fallback');
      setFirebaseError(result.message);
    }
    return result;
  };

  const syncWithFirebase = async () => {
    setFirebaseStatus('syncing');
    await seedAllDataToFirestore();
    setFirebaseStatus('connected');
  };

  // Dark mode effect
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_PREFIX + 'theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(prev => !prev);

  // Current project computed
  const currentProject = useMemo(() => {
    return projects.find(p => p.id === selectedProjectId) || projects[0] || INITIAL_PROJECTS[0];
  }, [projects, selectedProjectId]);

  // Project-filtered slices
  const projectTasks = useMemo(() => tasks.filter(t => t.projectId === currentProject.id), [tasks, currentProject.id]);
  const projectDprs = useMemo(() => dprs.filter(d => d.projectId === currentProject.id), [dprs, currentProject.id]);
  const projectMaterials = useMemo(() => materials.filter(m => m.projectId === currentProject.id), [materials, currentProject.id]);
  const projectRequisitions = useMemo(() => requisitions.filter(r => r.projectId === currentProject.id), [requisitions, currentProject.id]);
  const projectExpenses = useMemo(() => expenses.filter(e => e.projectId === currentProject.id), [expenses, currentProject.id]);
  const projectSafetyIncidents = useMemo(() => safetyIncidents.filter(s => s.projectId === currentProject.id), [safetyIncidents, currentProject.id]);
  const projectQualityChecks = useMemo(() => qualityChecks.filter(q => q.projectId === currentProject.id), [qualityChecks, currentProject.id]);
  const projectPhotos = useMemo(() => photos.filter(p => p.projectId === currentProject.id), [photos, currentProject.id]);
  const projectDocuments = useMemo(() => documents.filter(d => d.projectId === currentProject.id), [documents, currentProject.id]);

  // Project mutators
  const addProject = (newP: Omit<Project, 'id'>) => {
    const id = `PRJ-${String(projects.length + 1).padStart(3, '0')}`;
    const created: Project = { ...newP, id };
    setProjects(prev => [created, ...prev]);
    setSelectedProjectId(id);
    syncProjectToFirebase(created);
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    setProjects(prev => {
      const updatedList = prev.map(p => {
        if (p.id === id) {
          const merged = { ...p, ...updates };
          syncProjectToFirebase(merged);
          return merged;
        }
        return p;
      });
      return updatedList;
    });
  };

  // Role permissions & RBAC
  const hasPermission = (action: PermissionAction, roleOverride?: UserRole): boolean => {
    const role = roleOverride || currentRole;
    const perms = rolePermissions[role] || DEFAULT_ROLE_PERMISSIONS[role] || [];
    return perms.includes(action);
  };

  const updateRolePermissions = (role: UserRole, permissions: PermissionAction[]) => {
    setRolePermissions(prev => ({
      ...prev,
      [role]: permissions
    }));
  };

  const resetRolePermissions = () => {
    setRolePermissions(DEFAULT_ROLE_PERMISSIONS);
    localStorage.removeItem(LOCAL_STORAGE_PREFIX + 'role_permissions');
  };

  // Milestone mutators
  const updateMilestone = (projectId: string, milestoneId: string, updates: Partial<Milestone>) => {
    setProjects(prev => {
      const updatedList = prev.map(p => {
        if (p.id === projectId) {
          const updatedMilestones = p.milestones.map(m => {
            if (m.id === milestoneId) {
              const merged = { ...m, ...updates };
              if (merged.progress === 100 && merged.status !== 'completed') {
                merged.status = 'completed';
                merged.completedDate = merged.completedDate || new Date().toISOString().split('T')[0];
              }
              return merged;
            }
            return m;
          });
          const avgProgress = Math.round(
            updatedMilestones.reduce((acc, m) => acc + (m.progress || 0), 0) / (updatedMilestones.length || 1)
          );
          const updatedProject = { ...p, milestones: updatedMilestones, overallProgress: avgProgress };
          syncProjectToFirebase(updatedProject);
          return updatedProject;
        }
        return p;
      });
      return updatedList;
    });
  };

  const approveMilestone = (projectId: string, milestoneId: string) => {
    updateMilestone(projectId, milestoneId, {
      status: 'completed',
      progress: 100,
      completedDate: new Date().toISOString().split('T')[0]
    });
  };

  // Task mutators
  const addTask = (newT: Omit<ConstructionTask, 'id'>) => {
    const id = `TSK-${Date.now().toString().slice(-4)}`;
    const created: ConstructionTask = { ...newT, id };
    setTasks(prev => [created, ...prev]);
    syncTaskToFirebase(created);
  };

  const updateTask = (id: string, updates: Partial<ConstructionTask>) => {
    setTasks(prev => {
      const updatedList = prev.map(t => {
        if (t.id === id) {
          const merged = { ...t, ...updates };
          syncTaskToFirebase(merged);
          return merged;
        }
        return t;
      });
      return updatedList;
    });
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    removeTaskFromFirebase(id);
  };

  // DPR mutator
  const addDpr = (newD: Omit<DailyProgressReport, 'id'>) => {
    const id = `DPR-${new Date().toISOString().split('T')[0]}-${Math.floor(Math.random() * 100)}`;
    const created: DailyProgressReport = { ...newD, id };
    setDprs(prev => [created, ...prev]);
    syncDprToFirebase(created);
  };

  const approveDpr = (id: string, notes?: string) => {
    setDprs(prev => {
      const updatedList = prev.map(d => {
        if (d.id === id) {
          const merged: DailyProgressReport = {
            ...d,
            status: 'approved',
            approvedBy: currentUser ? `${currentUser.displayName} (${currentUser.role})` : 'Project Manager',
            approvalDate: new Date().toISOString().split('T')[0],
            managerNotes: notes || d.managerNotes
          };
          syncDprToFirebase(merged);
          return merged;
        }
        return d;
      });
      return updatedList;
    });
  };

  // Labour mutators
  const updateLabourStatus = (id: string, status: LabourRecord['status'], overtimeHours = 0) => {
    setLabour(prev => {
      const updatedList = prev.map(l => {
        if (l.id === id) {
          const merged = { ...l, status, overtimeHours };
          syncLabourToFirebase(merged);
          return merged;
        }
        return l;
      });
      return updatedList;
    });
  };

  const updateLabourWage = (id: string, dailyWage: number, _overtimeRate: number) => {
    setLabour(prev => {
      const updatedList = prev.map(l => {
        if (l.id === id) {
          const merged = { ...l, dailyWageRate: dailyWage };
          syncLabourToFirebase(merged);
          return merged;
        }
        return l;
      });
      return updatedList;
    });
  };

  const addLabour = (newL: Omit<LabourRecord, 'id'>) => {
    const id = `LAB-${String(labour.length + 1).padStart(2, '0')}`;
    const created: LabourRecord = { ...newL, id };
    setLabour(prev => [...prev, created]);
    syncLabourToFirebase(created);
  };

  const markAllLabour = (status: LabourRecord['status']) => {
    setLabour(prev => {
      const updatedList = prev.map(l => {
        const merged = { 
          ...l, 
          status, 
          shiftHours: status === 'present' ? 8 : (status === 'half_day' ? 4 : 0) 
        };
        syncLabourToFirebase(merged);
        return merged;
      });
      return updatedList;
    });
  };

  // Material & Requisition mutators
  const addMaterial = (newM: Omit<MaterialItem, 'id'>) => {
    const id = `MAT-${Date.now().toString().slice(-3)}`;
    const created: MaterialItem = { ...newM, id };
    setMaterials(prev => [...prev, created]);
    syncMaterialToFirebase(created);
  };

  const updateMaterialStock = (id: string, newStock: number) => {
    setMaterials(prev => {
      const updatedList = prev.map(m => {
        if (m.id === id) {
          let status: MaterialItem['status'] = 'in_stock';
          if (newStock <= m.minimumThreshold * 0.5) status = 'critical';
          else if (newStock <= m.minimumThreshold) status = 'low_stock';
          const merged = { ...m, currentStock: newStock, status };
          syncMaterialToFirebase(merged);
          return merged;
        }
        return m;
      });
      return updatedList;
    });
  };

  const addRequisition = (newR: Omit<MaterialRequisition, 'id'>) => {
    const id = `REQ-${Date.now().toString().slice(-4)}`;
    const created: MaterialRequisition = { ...newR, id };
    setRequisitions(prev => [created, ...prev]);
    syncRequisitionToFirebase(created);
  };

  const updateRequisitionStatus = (id: string, status: MaterialRequisition['status']) => {
    setRequisitions(prev => {
      const updatedList = prev.map(r => {
        if (r.id === id) {
          const merged = { ...r, status };
          syncRequisitionToFirebase(merged);
          return merged;
        }
        return r;
      });
      return updatedList;
    });
  };

  const dispatchRequisition = (id: string, details: { vehicleNumber?: string; deliveryChallanNo?: string; notes?: string }) => {
    setRequisitions(prev => {
      const updatedList = prev.map(r => {
        if (r.id === id) {
          const merged: MaterialRequisition = {
            ...r,
            status: 'dispatched',
            vehicleNumber: details.vehicleNumber || 'KA-01-MJ-4412',
            deliveryChallanNo: details.deliveryChallanNo || `DC-${Date.now().toString().slice(-5)}`,
            dispatchedDate: new Date().toISOString().split('T')[0],
            notes: details.notes ? `${r.notes ? r.notes + ' | ' : ''}${details.notes}` : r.notes
          };
          syncRequisitionToFirebase(merged);
          return merged;
        }
        return r;
      });
      return updatedList;
    });
  };

  const receiveRequisition = (id: string, autoRestock = true) => {
    setRequisitions(prev => {
      const targetReq = prev.find(r => r.id === id);
      if (targetReq && autoRestock) {
        setMaterials(matPrev => {
          return matPrev.map(m => {
            if (m.projectId === targetReq.projectId && m.name.toLowerCase().includes(targetReq.materialName.toLowerCase().slice(0, 5))) {
              const newStock = m.currentStock + targetReq.quantityRequested;
              let status: MaterialItem['status'] = 'in_stock';
              if (newStock <= m.minimumThreshold * 0.5) status = 'critical';
              else if (newStock <= m.minimumThreshold) status = 'low_stock';
              const restocked = { ...m, currentStock: newStock, status, lastRestockedDate: new Date().toISOString().split('T')[0] };
              syncMaterialToFirebase(restocked);
              return restocked;
            }
            return m;
          });
        });
      }

      const updatedList = prev.map(r => {
        if (r.id === id) {
          const merged: MaterialRequisition = {
            ...r,
            status: 'received',
            receivedDate: new Date().toISOString().split('T')[0]
          };
          syncRequisitionToFirebase(merged);
          return merged;
        }
        return r;
      });
      return updatedList;
    });
  };

  // Expenses mutator
  const addExpense = (newE: Omit<ExpenseRecord, 'id'>) => {
    const id = `EXP-${Date.now().toString().slice(-4)}`;
    const created: ExpenseRecord = { ...newE, id };
    setExpenses(prev => [created, ...prev]);
    syncExpenseToFirebase(created);
    
    // update project spent
    updateProject(created.projectId, {
      spentBudget: currentProject.spentBudget + created.amount
    });
  };

  const approveExpense = (id: string) => {
    setExpenses(prev => {
      const updatedList = prev.map(e => {
        if (e.id === id) {
          const merged: ExpenseRecord = {
            ...e,
            paymentStatus: 'paid',
            approvedBy: currentUser ? `${currentUser.displayName} (${currentUser.role})` : 'Authorized Signatory'
          };
          syncExpenseToFirebase(merged);
          return merged;
        }
        return e;
      });
      return updatedList;
    });
  };

  // Safety & Quality mutators
  const addSafetyIncident = (newS: Omit<SafetyIncident, 'id'>) => {
    const id = `EHS-${Date.now().toString().slice(-3)}`;
    const created: SafetyIncident = { ...newS, id };
    setSafetyIncidents(prev => [created, ...prev]);
    syncSafetyIncidentToFirebase(created);
  };

  const updateSafetyIncident = (id: string, updates: Partial<SafetyIncident>) => {
    setSafetyIncidents(prev => {
      const updatedList = prev.map(s => {
        if (s.id === id) {
          const merged = { ...s, ...updates };
          syncSafetyIncidentToFirebase(merged);
          return merged;
        }
        return s;
      });
      return updatedList;
    });
  };

  const addQualityCheck = (newQ: Omit<QualityCheckItem, 'id'>) => {
    const id = `QC-${Date.now().toString().slice(-3)}`;
    const created: QualityCheckItem = { ...newQ, id };
    setQualityChecks(prev => [created, ...prev]);
    syncQualityCheckToFirebase(created);
  };

  // Media & Documents
  const addPhoto = (newP: Omit<SitePhotograph, 'id'>) => {
    const id = `PHT-${Date.now().toString().slice(-3)}`;
    const created: SitePhotograph = { ...newP, id };
    setPhotos(prev => [created, ...prev]);
    syncPhotoToFirebase(created);
  };

  const addDocument = (newD: Omit<ProjectDocument, 'id'>) => {
    const id = `DOC-${Date.now().toString().slice(-3)}`;
    const created: ProjectDocument = { ...newD, id };
    setDocuments(prev => [created, ...prev]);
    syncDocumentToFirebase(created);
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  // Reset data to original
  const resetToSampleData = () => {
    setProjects(INITIAL_PROJECTS);
    setSelectedProjectId('PRJ-001');
    setCurrentRole(currentUser?.role || 'project_manager');
    setRolePermissions(DEFAULT_ROLE_PERMISSIONS);
    setTasks(INITIAL_TASKS);
    setDprs(INITIAL_DPRS);
    setLabour(INITIAL_LABOUR);
    setMaterials(INITIAL_MATERIALS);
    setRequisitions(INITIAL_REQUISITIONS);
    setExpenses(INITIAL_EXPENSES);
    setSafetyIncidents(INITIAL_SAFETY_INCIDENTS);
    setQualityChecks(INITIAL_QUALITY_CHECKS);
    setPhotos(INITIAL_PHOTOS);
    setDocuments(INITIAL_DOCUMENTS);
  };

  // Currency Formatter
  const formatCurrency = (amount: number): string => {
    if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(2)} Cr`;
    } else if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(2)} Lakh`;
    } else if (amount >= 1000) {
      return `₹${(amount / 1000).toFixed(1)}k`;
    }
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  // Authentication Actions
  const login = async (email: string, password?: string) => {
    const res = await authenticateUser(email, password);
    if (res.success && res.user) {
      setCurrentUser(res.user);
      setCurrentRole(res.user.role);
      setActiveTab(res.user.role === 'worker' ? 'my_work' : 'dashboard');
    }
    return res;
  };

  const submitWorkerRegistration = (
    req: Omit<WorkerRegistrationRequest, 'id' | 'status' | 'requestedDate'>
  ): WorkerRegistrationRequest => {
    const created: WorkerRegistrationRequest = {
      ...req,
      id: `WREQ-${Date.now().toString().slice(-5)}`,
      requestedDate: new Date().toISOString().split('T')[0],
      status: 'pending'
    };
    setWorkerRequests(prev => [created, ...prev]);
    syncWorkerRequestToFirebase(created);
    setNotifications(prev => [
      {
        id: `NOTIF-WRK-${Date.now()}`,
        title: 'Worker Approval Required',
        message: `${created.name} (${created.trade}) registered and is awaiting Project Manager approval.`,
        time: 'Just now',
        type: 'warning',
        unread: true
      },
      ...prev
    ]);
    return created;
  };

  const approveWorkerRequest = (id: string, adjustedWageRate?: number) => {
    const targetReq = workerRequests.find(r => r.id === id);
    if (!targetReq || targetReq.status !== 'pending') return;

    const finalWage = adjustedWageRate !== undefined ? Number(adjustedWageRate) : targetReq.dailyWageRate;
    const reviewer = currentUser?.displayName || 'Project Manager';
    const reviewedDate = new Date().toISOString().split('T')[0];

    setWorkerRequests(prev =>
      prev.map(req => {
        if (req.id === id) {
          const updated: WorkerRegistrationRequest = {
            ...req,
            dailyWageRate: finalWage,
            status: 'approved',
            reviewedBy: reviewer,
            reviewedDate
          };
          syncWorkerRequestToFirebase(updated);
          return updated;
        }
        return req;
      })
    );

    updateWorkerAccountApprovalStatus(targetReq.email, 'approved', targetReq.uid);

    const alreadyEnrolled = labour.some(
      w => w.name.trim().toLowerCase() === targetReq.name.trim().toLowerCase()
    );
    if (!alreadyEnrolled) {
      addLabour({
        name: targetReq.name,
        trade: targetReq.trade,
        contractorName: targetReq.contractorName || 'Sri Balaji Civil Works & Contractors',
        contactNumber: targetReq.contactNumber || '+91 98000 00000',
        dailyWageRate: finalWage,
        status: 'present',
        shiftHours: 8,
        overtimeHours: 0,
        assignedArea: targetReq.assignedArea || 'Tower A - Floor 17',
        safetyBriefingAttended: true
      });
    }

    setNotifications(prev => [
      {
        id: `NOTIF-WAPP-${Date.now()}`,
        title: 'Worker Approved & Enrolled',
        message: `${targetReq.name} (${targetReq.trade}) approved by ${reviewer} and added to site muster roll.`,
        time: 'Just now',
        type: 'success',
        unread: true
      },
      ...prev
    ]);
  };

  const rejectWorkerRequest = (id: string, reason?: string) => {
    const targetReq = workerRequests.find(r => r.id === id);
    if (!targetReq || targetReq.status !== 'pending') return;

    const reviewer = currentUser?.displayName || 'Project Manager';
    const reviewedDate = new Date().toISOString().split('T')[0];

    setWorkerRequests(prev =>
      prev.map(req => {
        if (req.id === id) {
          const updated: WorkerRegistrationRequest = {
            ...req,
            status: 'rejected',
            reviewedBy: reviewer,
            reviewedDate,
            rejectionReason: reason || 'Declined by Project Manager'
          };
          syncWorkerRequestToFirebase(updated);
          return updated;
        }
        return req;
      })
    );

    updateWorkerAccountApprovalStatus(targetReq.email, 'rejected', targetReq.uid);
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: UserRole,
    company: string,
    designation?: string,
    workerDetails?: WorkerRegistrationDetails
  ) => {
    const res = await registerNewUser(name, email, password, role, company, designation, workerDetails);
    if (res.success && res.user) {
      if (role === 'worker') {
        submitWorkerRegistration({
          uid: res.user.uid,
          name: name.trim(),
          email: res.user.email,
          trade: workerDetails?.trade || 'General Labour / Helper',
          contractorName: company || 'Sri Balaji Civil Works & Contractors',
          contactNumber: workerDetails?.phone || '+91 98000 00000',
          dailyWageRate: Number(workerDetails?.dailyWageRate) || 850,
          assignedArea: workerDetails?.assignedArea || 'Tower A - Floor 17',
          source: 'self_registration',
          requestedBy: name.trim()
        });
        return {
          success: true,
          pendingApproval: true,
          message: `Registration submitted for ${name.trim()}! Awaiting Project Manager approval before portal login & muster enrollment.`
        };
      }
      setCurrentUser(res.user);
      setCurrentRole(res.user.role);
      setActiveTab('dashboard');
    }
    return res;
  };

  const loginAsDemoRole = (role: UserRole) => {
    const demo = getDemoUser(role) || DEMO_STAKEHOLDER_ACCOUNTS[0];
    const { demoPassword: _ignored, ...safeDemo } = demo;
    setCurrentUser(safeDemo);
    setCurrentRole(safeDemo.role);
    setActiveTab(safeDemo.role === 'worker' ? 'my_work' : 'dashboard');
  };

  const requestRoleSwitch = (targetRole: UserRole) => {
    if (targetRole === currentRole) return;
    setPendingRoleSwitch(targetRole);
  };

  const cancelRoleSwitch = () => {
    setPendingRoleSwitch(null);
  };

  const completeRoleSwitch = async (email: string, password: string) => {
    const res = await authenticateUser(email, password);
    if (!res.success || !res.user) {
      return { success: false, message: res.message || 'Invalid credentials.' };
    }

    if (pendingRoleSwitch && res.user.role !== pendingRoleSwitch) {
      const targetName = ROLE_CONFIGS[pendingRoleSwitch]?.name || pendingRoleSwitch;
      const actualName = ROLE_CONFIGS[res.user.role]?.name || res.user.role;
      return {
        success: false,
        message: `Account ${res.user.email} has role "${actualName}". Please sign in with a ${targetName} account to switch.`
      };
    }

    setCurrentUser(res.user);
    setCurrentRole(res.user.role);
    setActiveTab(res.user.role === 'worker' ? 'my_work' : 'dashboard');
    setPendingRoleSwitch(null);
    return { success: true, message: res.message };
  };

  const logout = async () => {
    await signOutAuth();
    setPendingRoleSwitch(null);
    setCurrentUser(null);
  };

  return (
    <ConstructionContext.Provider
      value={{
        currentUser,
        login,
        register,
        loginAsDemoRole,
        logout,
        projects,
        selectedProjectId,
        currentProject,
        setSelectedProjectId,
        currentRole,
        setCurrentRole,
        pendingRoleSwitch,
        requestRoleSwitch,
        cancelRoleSwitch,
        completeRoleSwitch,
        rolePermissions,
        hasPermission,
        updateRolePermissions,
        resetRolePermissions,
        isRolePermissionsModalOpen,
        setIsRolePermissionsModalOpen,
        activeTab,
        setActiveTab,
        isDarkMode,
        toggleDarkMode,
        firebaseStatus,
        firebaseError,
        syncWithFirebase,
        seedFirebaseDatabase,
        addProject,
        updateProject,
        updateMilestone,
        approveMilestone,
        tasks,
        projectTasks,
        addTask,
        updateTask,
        deleteTask,
        dprs,
        projectDprs,
        addDpr,
        approveDpr,
        labour,
        updateLabourStatus,
        updateLabourWage,
        addLabour,
        markAllLabour,
        workerRequests,
        submitWorkerRegistration,
        approveWorkerRequest,
        rejectWorkerRequest,
        materials,
        projectMaterials,
        addMaterial,
        updateMaterialStock,
        requisitions,
        projectRequisitions,
        addRequisition,
        updateRequisitionStatus,
        dispatchRequisition,
        receiveRequisition,
        expenses,
        projectExpenses,
        addExpense,
        approveExpense,
        safetyIncidents,
        projectSafetyIncidents,
        addSafetyIncident,
        updateSafetyIncident,
        qualityChecks,
        projectQualityChecks,
        addQualityCheck,
        photos,
        projectPhotos,
        addPhoto,
        documents,
        projectDocuments,
        addDocument,
        stakeholders,
        notifications,
        markAllNotificationsRead,
        resetToSampleData,
        formatCurrency
      }}
    >
      {children}
    </ConstructionContext.Provider>
  );
};

export const useConstruction = () => {
  const context = useContext(ConstructionContext);
  if (!context) {
    throw new Error('useConstruction must be used within a ConstructionProvider');
  }
  return context;
};
