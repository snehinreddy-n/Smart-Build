import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot,
  query,
  limit
} from "firebase/firestore";
import { db } from "./config";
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
  WorkerRegistrationRequest
} from "../types";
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
  INITIAL_DOCUMENTS
} from "../data/sampleData";

// Collection Names
export const COLLECTIONS = {
  PROJECTS: "smartbuild_projects",
  TASKS: "smartbuild_tasks",
  DPRS: "smartbuild_dprs",
  LABOUR: "smartbuild_labour",
  MATERIALS: "smartbuild_materials",
  REQUISITIONS: "smartbuild_requisitions",
  EXPENSES: "smartbuild_expenses",
  SAFETY: "smartbuild_safety",
  QUALITY: "smartbuild_quality",
  PHOTOS: "smartbuild_photos",
  DOCUMENTS: "smartbuild_documents",
  WORKER_REQUESTS: "smartbuild_worker_requests"
} as const;

// Check connection to Firestore
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    const q = query(collection(db, COLLECTIONS.PROJECTS), limit(1));
    await getDocs(q);
    return true;
  } catch (error) {
    console.warn("Firestore connection check failed or permission pending:", error);
    return false;
  }
}

// Seed all initial sample datasets into Firestore
export async function seedAllDataToFirestore(): Promise<{ success: boolean; message: string }> {
  try {
    console.log("Starting Firebase Firestore seeding...");

    // Seed Projects
    for (const p of INITIAL_PROJECTS) {
      await setDoc(doc(db, COLLECTIONS.PROJECTS, p.id), p, { merge: true });
    }

    // Seed Tasks
    for (const t of INITIAL_TASKS) {
      await setDoc(doc(db, COLLECTIONS.TASKS, t.id), t, { merge: true });
    }

    // Seed DPRs
    for (const d of INITIAL_DPRS) {
      await setDoc(doc(db, COLLECTIONS.DPRS, d.id), d, { merge: true });
    }

    // Seed Labour
    for (const l of INITIAL_LABOUR) {
      await setDoc(doc(db, COLLECTIONS.LABOUR, l.id), l, { merge: true });
    }

    // Seed Materials
    for (const m of INITIAL_MATERIALS) {
      await setDoc(doc(db, COLLECTIONS.MATERIALS, m.id), m, { merge: true });
    }

    // Seed Requisitions
    for (const r of INITIAL_REQUISITIONS) {
      await setDoc(doc(db, COLLECTIONS.REQUISITIONS, r.id), r, { merge: true });
    }

    // Seed Expenses
    for (const e of INITIAL_EXPENSES) {
      await setDoc(doc(db, COLLECTIONS.EXPENSES, e.id), e, { merge: true });
    }

    // Seed Safety
    for (const s of INITIAL_SAFETY_INCIDENTS) {
      await setDoc(doc(db, COLLECTIONS.SAFETY, s.id), s, { merge: true });
    }

    // Seed Quality
    for (const q of INITIAL_QUALITY_CHECKS) {
      await setDoc(doc(db, COLLECTIONS.QUALITY, q.id), q, { merge: true });
    }

    // Seed Photos
    for (const ph of INITIAL_PHOTOS) {
      await setDoc(doc(db, COLLECTIONS.PHOTOS, ph.id), ph, { merge: true });
    }

    // Seed Documents
    for (const docItem of INITIAL_DOCUMENTS) {
      await setDoc(doc(db, COLLECTIONS.DOCUMENTS, docItem.id), docItem, { merge: true });
    }

    console.log("Firebase Firestore seeding successfully completed!");
    return { success: true, message: "Successfully synced all construction project records to Firebase Cloud Firestore!" };
  } catch (error: any) {
    console.error("Error seeding to Firestore:", error);
    return { 
      success: false, 
      message: error?.message || "Failed to seed to Firestore. Check Firebase security rules in Firebase Console." 
    };
  }
}

// Generic real-time subscription helper with fallback
export function subscribeToCollection<T>(
  collectionName: string, 
  onData: (data: T[]) => void, 
  onError?: (error: Error) => void
) {
  try {
    return onSnapshot(
      collection(db, collectionName),
      (snapshot) => {
        const items: T[] = [];
        snapshot.forEach((docSnapshot) => {
          items.push(docSnapshot.data() as T);
        });
        if (items.length > 0) {
          onData(items);
        }
      },
      (error) => {
        console.warn(`Firestore listener error on ${collectionName}:`, error);
        if (onError) onError(error);
      }
    );
  } catch (err: any) {
    console.warn(`Could not attach listener for ${collectionName}:`, err);
    if (onError) onError(err);
    return () => {};
  }
}

// Firestore Entity Persistence Helpers
export async function syncProjectToFirebase(project: Project) {
  try {
    await setDoc(doc(db, COLLECTIONS.PROJECTS, project.id), project, { merge: true });
  } catch (e) {
    console.warn("Firebase sync project error:", e);
  }
}

export async function syncTaskToFirebase(task: ConstructionTask) {
  try {
    await setDoc(doc(db, COLLECTIONS.TASKS, task.id), task, { merge: true });
  } catch (e) {
    console.warn("Firebase sync task error:", e);
  }
}

export async function removeTaskFromFirebase(taskId: string) {
  try {
    await deleteDoc(doc(db, COLLECTIONS.TASKS, taskId));
  } catch (e) {
    console.warn("Firebase remove task error:", e);
  }
}

export async function syncDprToFirebase(dpr: DailyProgressReport) {
  try {
    await setDoc(doc(db, COLLECTIONS.DPRS, dpr.id), dpr, { merge: true });
  } catch (e) {
    console.warn("Firebase sync DPR error:", e);
  }
}

export async function syncLabourToFirebase(labour: LabourRecord) {
  try {
    await setDoc(doc(db, COLLECTIONS.LABOUR, labour.id), labour, { merge: true });
  } catch (e) {
    console.warn("Firebase sync labour error:", e);
  }
}

export async function syncMaterialToFirebase(material: MaterialItem) {
  try {
    await setDoc(doc(db, COLLECTIONS.MATERIALS, material.id), material, { merge: true });
  } catch (e) {
    console.warn("Firebase sync material error:", e);
  }
}

export async function syncRequisitionToFirebase(requisition: MaterialRequisition) {
  try {
    await setDoc(doc(db, COLLECTIONS.REQUISITIONS, requisition.id), requisition, { merge: true });
  } catch (e) {
    console.warn("Firebase sync requisition error:", e);
  }
}

export async function syncExpenseToFirebase(expense: ExpenseRecord) {
  try {
    await setDoc(doc(db, COLLECTIONS.EXPENSES, expense.id), expense, { merge: true });
  } catch (e) {
    console.warn("Firebase sync expense error:", e);
  }
}

export async function syncSafetyIncidentToFirebase(incident: SafetyIncident) {
  try {
    await setDoc(doc(db, COLLECTIONS.SAFETY, incident.id), incident, { merge: true });
  } catch (e) {
    console.warn("Firebase sync safety incident error:", e);
  }
}

export async function syncQualityCheckToFirebase(check: QualityCheckItem) {
  try {
    await setDoc(doc(db, COLLECTIONS.QUALITY, check.id), check, { merge: true });
  } catch (e) {
    console.warn("Firebase sync quality check error:", e);
  }
}

export async function syncPhotoToFirebase(photo: SitePhotograph) {
  try {
    await setDoc(doc(db, COLLECTIONS.PHOTOS, photo.id), photo, { merge: true });
  } catch (e) {
    console.warn("Firebase sync photo error:", e);
  }
}

export async function syncDocumentToFirebase(document: ProjectDocument) {
  try {
    await setDoc(doc(db, COLLECTIONS.DOCUMENTS, document.id), document, { merge: true });
  } catch (e) {
    console.warn("Firebase sync document error:", e);
  }
}

export async function syncWorkerRequestToFirebase(request: WorkerRegistrationRequest) {
  try {
    await setDoc(doc(db, COLLECTIONS.WORKER_REQUESTS, request.id), request, { merge: true });
  } catch (e) {
    console.warn("Firebase sync worker request error:", e);
  }
}
