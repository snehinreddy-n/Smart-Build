import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  updateProfile,
  User as FirebaseUser
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "./config";
import { AuthUser, LabourTrade, UserRole } from "../types";
import { INITIAL_STAKEHOLDERS } from "../data/sampleData";

// Predefined Demo Stakeholder Accounts for academic evaluations & testing
export const DEMO_STAKEHOLDER_ACCOUNTS: AuthUser[] = [
  {
    uid: "demo-pm",
    email: "pm@apexpmc.in",
    demoPassword: "pm@1234",
    displayName: "Er. Rajesh V. Sharma (PMP)",
    role: "project_manager",
    designation: "General Manager - Construction Projects",
    company: "Apex Project Management Consultants",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
    phone: "+91 98451 77201",
    isDemo: true
  },
  {
    uid: "demo-owner",
    email: "owner@skylineurban.com",
    demoPassword: "owner@1234",
    displayName: "Vikramaditya Singhania",
    role: "owner",
    designation: "Managing Director & Investor",
    company: "Skyline Urban Infra Developers Ltd.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    phone: "+91 98440 55100",
    isDemo: true
  },
  {
    uid: "demo-engineer",
    email: "engineer@matrixstruct.com",
    demoPassword: "eng@1234",
    displayName: "Er. Ananya Sengupta",
    role: "civil_engineer",
    designation: "Senior Structural Engineer",
    company: "Matrix Structural Consultants",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
    phone: "+91 98452 33402",
    isDemo: true
  },
  {
    uid: "demo-supervisor",
    email: "supervisor@apexsite.in",
    demoPassword: "sup@1234",
    displayName: "Ramesh Babu",
    role: "site_supervisor",
    designation: "Chief Site Execution In-charge",
    company: "Apex Project Management Consultants",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80",
    phone: "+91 98453 99803",
    isDemo: true
  },
  {
    uid: "demo-contractor",
    email: "contractor@balajicivil.in",
    demoPassword: "con@1234",
    displayName: "Balaji Venkat",
    role: "contractor",
    designation: "Managing Partner",
    company: "Sri Balaji Civil Works & Contractors",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80",
    phone: "+91 98454 11204",
    isDemo: true
  },
  {
    uid: "demo-supplier",
    email: "supplier@tatabuildsupply.com",
    demoPassword: "supp@1234",
    displayName: "Deepak Agrawal",
    role: "supplier",
    designation: "Key Account Manager - Southern Region",
    company: "Tata Steel & UltraTech Direct Supply",
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80",
    phone: "+91 98455 66705",
    isDemo: true
  },
  {
    uid: "demo-safety",
    email: "safety@safeguard-ehs.org",
    demoPassword: "ehs@1234",
    displayName: "Mohan Lal (NEBOSH IGC)",
    role: "safety_officer",
    designation: "Health, Safety & Environment (EHS) Lead",
    company: "SafeGuard Industrial Solutions",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    phone: "+91 98456 22306",
    isDemo: true
  },
  {
    uid: "demo-worker",
    email: "worker@balajicivil.in",
    demoPassword: "wrk@1234",
    displayName: "Kiran Kumar (Mason)",
    role: "worker",
    designation: "Senior Master Mason",
    company: "Sri Balaji Civil Works & Contractors",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80",
    phone: "+91 98457 44507",
    trade: "Mason",
    dailyWageRate: 950,
    assignedArea: "Tower A - Floor 17",
    isDemo: true
  }
];

const LOCAL_REGISTERED_USERS_KEY = "smartbuild_registered_users";

interface LocalRegisteredRecord {
  user: AuthUser;
  password: string;
}

function getLocalRegisteredUsers(): LocalRegisteredRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_REGISTERED_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalRegisteredUser(user: AuthUser, password: string): void {
  try {
    const list = getLocalRegisteredUsers().filter(
      item => item.user.email.toLowerCase() !== user.email.toLowerCase()
    );
    list.push({ user, password });
    localStorage.setItem(LOCAL_REGISTERED_USERS_KEY, JSON.stringify(list));
  } catch (e) {
    console.warn("Could not save local user registry:", e);
  }
}

export async function updateWorkerAccountApprovalStatus(
  email: string,
  approvalStatus: 'approved' | 'rejected',
  uid?: string
): Promise<void> {
  const cleanEmail = email.trim().toLowerCase();
  try {
    const list = getLocalRegisteredUsers();
    let matchedUid = uid;
    const updatedList = list.map(item => {
      if (item.user.email.toLowerCase() === cleanEmail || (uid && item.user.uid === uid)) {
        matchedUid = matchedUid || item.user.uid;
        return {
          ...item,
          user: {
            ...item.user,
            approvalStatus
          }
        };
      }
      return item;
    });
    localStorage.setItem(LOCAL_REGISTERED_USERS_KEY, JSON.stringify(updatedList));

    if (matchedUid) {
      await setDoc(doc(db, "smartbuild_users", matchedUid), { approvalStatus }, { merge: true });
    }
  } catch (e) {
    console.warn("Could not update worker approval status:", e);
  }
}

// Helper to find demo stakeholder by role or email
export function getDemoUser(roleOrEmail: string): AuthUser | undefined {
  return DEMO_STAKEHOLDER_ACCOUNTS.find(
    u => u.role === roleOrEmail || u.email.toLowerCase() === roleOrEmail.toLowerCase()
  );
}

// Sign in with email & password (supports demo persona accounts, local registry, and Firebase Auth)
export async function authenticateUser(
  email: string, 
  password?: string
): Promise<{ success: boolean; user?: AuthUser; message?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanPassword = password ?? "";

  if (!cleanEmail || !cleanPassword) {
    return {
      success: false,
      message: "Please enter both email address and password."
    };
  }

  // 1. Check if email matches one of the demo stakeholder accounts and validate its password
  const matchedDemo = DEMO_STAKEHOLDER_ACCOUNTS.find(u => u.email.toLowerCase() === cleanEmail);
  if (matchedDemo) {
    if (cleanPassword !== matchedDemo.demoPassword) {
      return {
        success: false,
        message: `Incorrect password for ${matchedDemo.email}. Check the role credential card or re-enter the password.`
      };
    }

    const { demoPassword: _ignored, ...safeDemoUser } = matchedDemo;
    return {
      success: true,
      user: safeDemoUser,
      message: `Welcome back, ${matchedDemo.displayName} (${matchedDemo.designation})`
    };
  }

  // 2. Check locally registered users (supports offline/demo registration)
  const localMatch = getLocalRegisteredUsers().find(
    r => r.user.email.toLowerCase() === cleanEmail
  );
  if (localMatch) {
    if (localMatch.password !== cleanPassword) {
      return {
        success: false,
        message: "Incorrect password for this account. Please try again."
      };
    }

    // Check Firestore status in case a Project Manager approved/rejected from another session
    let effectiveStatus = localMatch.user.approvalStatus;
    try {
      const userDoc = await getDoc(doc(db, "smartbuild_users", localMatch.user.uid));
      if (userDoc.exists()) {
        const fsStatus = userDoc.data().approvalStatus;
        if (fsStatus === 'approved' || fsStatus === 'pending' || fsStatus === 'rejected') {
          effectiveStatus = fsStatus;
        }
      }
    } catch {
      // Fallback to local status
    }

    if (effectiveStatus === 'pending') {
      return {
        success: false,
        message: "Your worker registration is awaiting Project Manager approval. You can sign in once approved."
      };
    }
    if (effectiveStatus === 'rejected') {
      return {
        success: false,
        message: "Your worker registration was declined by the Project Manager. Please contact your site supervisor."
      };
    }

    return {
      success: true,
      user: { ...localMatch.user, approvalStatus: effectiveStatus || 'approved' },
      message: `Welcome back, ${localMatch.user.displayName}`
    };
  }

  // 3. Attempt real Firebase Auth
  try {
    const cred = await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword);
    const fbUser = cred.user;

    // Fetch user role metadata from Firestore if available
    let role: UserRole = "project_manager";
    let company = "SmartBuild Construction Partner";
    let designation = "Site Engineer";
    let approvalStatus: AuthUser['approvalStatus'] = "approved";

    try {
      const userDoc = await getDoc(doc(db, "smartbuild_users", fbUser.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        if (data.role) role = data.role as UserRole;
        if (data.company) company = data.company;
        if (data.designation) designation = data.designation;
        if (data.approvalStatus) approvalStatus = data.approvalStatus;
      }
    } catch (e) {
      console.warn("Could not fetch user profile from Firestore:", e);
    }

    if (approvalStatus === 'pending') {
      await signOut(auth).catch(() => undefined);
      return {
        success: false,
        message: "Your worker registration is awaiting Project Manager approval. You can sign in once approved."
      };
    }

    if (approvalStatus === 'rejected') {
      await signOut(auth).catch(() => undefined);
      return {
        success: false,
        message: "Your worker registration was declined by the Project Manager. Please contact your site supervisor."
      };
    }

    const authUser: AuthUser = {
      uid: fbUser.uid,
      email: fbUser.email || cleanEmail,
      displayName: fbUser.displayName || cleanEmail.split("@")[0],
      role,
      company,
      designation,
      approvalStatus,
      avatar: fbUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(fbUser.displayName || cleanEmail)}&background=f97316&color=fff`,
      isDemo: false
    };

    return { success: true, user: authUser };
  } catch (error: any) {
    return { 
      success: false, 
      message: error?.message || "Invalid email or password. Please try again." 
    };
  }
}

export interface WorkerRegistrationDetails {
  trade?: LabourTrade;
  phone?: string;
  dailyWageRate?: number;
  assignedArea?: string;
}

// Register new user with Firebase Auth and sync profile to Firestore
export async function registerNewUser(
  name: string,
  email: string,
  password: string,
  role: UserRole,
  company: string,
  designation?: string,
  workerDetails?: WorkerRegistrationDetails
): Promise<{ success: boolean; user?: AuthUser; message?: string }> {
  const cleanEmail = email.trim().toLowerCase();

  try {
    let uid = `usr-${Date.now()}`;
    let avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=f97316&color=fff`;

    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      uid = cred.user.uid;
      await updateProfile(cred.user, { displayName: name, photoURL: avatar });
      if (role === 'worker') {
        await signOut(auth).catch(() => undefined);
      }
    } catch (fbErr: any) {
      console.warn("Firebase createUser skipped or offline, continuing with local profile:", fbErr.message);
    }

    const defaultDesignation = role === 'worker'
      ? (workerDetails?.trade ? `${workerDetails.trade} Operative` : "Site Worker")
      : "Site Lead";

    const approvalStatus: AuthUser['approvalStatus'] = role === 'worker' ? 'pending' : 'approved';

    const newUser: AuthUser = {
      uid,
      email: cleanEmail,
      displayName: name,
      role,
      company: company || (role === 'worker' ? "Sri Balaji Civil Works & Contractors" : "Independent Contractor / Consultant"),
      designation: designation || defaultDesignation,
      phone: workerDetails?.phone,
      trade: workerDetails?.trade,
      dailyWageRate: workerDetails?.dailyWageRate,
      assignedArea: workerDetails?.assignedArea,
      approvalStatus,
      avatar,
      isDemo: false
    };

    saveLocalRegisteredUser(newUser, password);

    // Store in Firestore
    try {
      await setDoc(doc(db, "smartbuild_users", uid), {
        uid,
        email: cleanEmail,
        displayName: name,
        role,
        company: newUser.company,
        designation: newUser.designation,
        approvalStatus,
        ...(workerDetails?.phone ? { phone: workerDetails.phone } : {}),
        ...(workerDetails?.trade ? { trade: workerDetails.trade } : {}),
        ...(workerDetails?.dailyWageRate ? { dailyWageRate: workerDetails.dailyWageRate } : {}),
        ...(workerDetails?.assignedArea ? { assignedArea: workerDetails.assignedArea } : {}),
        createdAt: new Date().toISOString()
      }, { merge: true });
    } catch (dbErr) {
      console.warn("Could not save user document in Firestore:", dbErr);
    }

    return { 
      success: true, 
      user: newUser, 
      message: role === 'worker'
        ? `Registration submitted for ${name}. A Project Manager must approve your worker request before you can sign in.`
        : `Account created successfully! Welcome to SmartBuild, ${name}.`
    };
  } catch (error: any) {
    return { 
      success: false, 
      message: error?.message || "Failed to create account. Please try again." 
    };
  }
}

// Sign out
export async function signOutAuth(): Promise<void> {
  try {
    await signOut(auth);
  } catch (e) {
    console.warn("Firebase sign out:", e);
  }
}
