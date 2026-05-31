import { mockUsers, mockStudents, mockAttendance, mockAcademics, mockFees, mockPlacements } from "./seed-data";
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, deleteDoc, onSnapshot, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const isFirebaseEnabled = typeof window !== "undefined" && 
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY && 
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

let app: any;
let db: any = null;

if (isFirebaseEnabled) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app);
  } catch (e) {
    console.error("Firebase initialization failed:", e);
  }
}

// Fallback Local Database using LocalStorage for offline demonstration
class LocalDbService {
  constructor() {
    if (typeof window !== "undefined" && db) {
      try {
        this.initFirestoreListeners();
        this.autoSeedFirestore();
      } catch (e) {
        console.error("Firestore database connection failed:", e);
      }
    }
  }

  private getItemId(collectionName: string, item: any): string {
    if (item.id) return String(item.id);
    if (item.uid) return String(item.uid);
    if (collectionName === "attendance") {
      return `${item.studentId}_${item.date}_${String(item.subject).replace(/[^a-zA-Z0-9]/g, "_")}`;
    }
    if (collectionName === "academics") {
      return `${item.studentId}_sem_${item.semester}`;
    }
    if (collectionName === "fees" || collectionName === "placements") {
      return String(item.studentId);
    }
    return `${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  }

  private initFirestoreListeners() {
    try {
      const collectionsToSync = [
        { path: "users", key: "db_users" },
        { path: "students", key: "db_students" },
        { path: "attendance", key: "db_attendance" },
        { path: "academics", key: "db_academics" },
        { path: "fees", key: "db_fees" },
        { path: "placements", key: "db_placements" },
        { path: "logs", key: "db_logs" },
        { path: "notifications", key: "db_notifications" }
      ];

      collectionsToSync.forEach(({ path, key }) => {
        try {
          onSnapshot(collection(db, path), (snapshot) => {
            const data: any[] = [];
            snapshot.forEach((doc) => {
              data.push(doc.data());
            });
            
            // If Firestore contains data, synchronize the local storage cache
            if (data.length > 0) {
              localStorage.setItem(key, JSON.stringify(data));
              window.dispatchEvent(new Event("localdb_update"));
            }
          }, (error) => {
            console.error(`Firestore listener error on ${path}:`, error);
          });
        } catch (innerError) {
          console.error(`Failed to register Firestore listener for ${path}:`, innerError);
        }
      });
    } catch (e) {
      console.error("Failed to initialize Firestore listeners:", e);
    }
  }

  private async autoSeedFirestore() {
    if (!db) return;
    try {
      const collectionsToSync = [
        { path: "users", defaultVal: mockUsers },
        { path: "students", defaultVal: mockStudents },
        { path: "attendance", defaultVal: mockAttendance },
        { path: "academics", defaultVal: mockAcademics },
        { path: "fees", defaultVal: mockFees },
        { path: "placements", defaultVal: mockPlacements }
      ];

      for (const { path, defaultVal } of collectionsToSync) {
        try {
          const snap = await getDocs(collection(db, path));
          if (snap.empty && defaultVal.length > 0) {
            console.log(`Auto-seeding empty Firestore collection: ${path}`);
            for (const item of defaultVal) {
              const docId = this.getItemId(path, item);
              await setDoc(doc(db, path, docId), item);
            }
          }
        } catch (innerError) {
          console.error(`Auto-seeding check failed for ${path}:`, innerError);
        }
      }
    } catch (e) {
      console.error("Firestore auto-seeding failed:", e);
    }
  }

  private async syncCollectionToFirestore(path: string, newArray: any[]) {
    if (!db) return;
    try {
      const snap = await getDocs(collection(db, path));
      const existingIds = new Set<string>();
      snap.forEach((doc) => existingIds.add(doc.id));

      const newIds = new Set<string>();
      for (const item of newArray) {
        const id = this.getItemId(path, item);
        newIds.add(id);
        await setDoc(doc(db, path, id), item);
      }

      // Delete items that are no longer present
      for (const id of existingIds) {
        if (!newIds.has(id)) {
          await deleteDoc(doc(db, path, id));
        }
      }
    } catch (e) {
      console.error(`Failed to sync collection ${path} to Firestore:`, e);
    }
  }

  private getStorageItem<T>(key: string, defaultValue: T): T {
    if (typeof window === "undefined") return defaultValue;
    const data = localStorage.getItem(key);
    if (!data) {
      this.setStorageItem(key, defaultValue);
      return defaultValue;
    }
    return JSON.parse(data) as T;
  }

  private setStorageItem(key: string, value: any): void {
    if (typeof window !== "undefined") {
      localStorage.setItem(key, JSON.stringify(value));
    }
  }

  getUsers() { return this.getStorageItem("db_users", mockUsers); }
  getStudents() {
    const students = this.getStorageItem("db_students", mockStudents);
    return (Array.isArray(students) ? students : mockStudents).map((s: any) => ({ ...s, semester: 8 }));
  }
  getAttendance() { return this.getStorageItem("db_attendance", mockAttendance); }
  getAcademics() {
    const academics = this.getStorageItem("db_academics", mockAcademics);
    return (Array.isArray(academics) ? academics : mockAcademics).map((a: any) => ({ ...a, semester: 8 }));
  }
  getFees() { return this.getStorageItem("db_fees", mockFees); }
  getPlacements() { return this.getStorageItem("db_placements", mockPlacements); }
  getLogs() {
    return this.getStorageItem("db_logs", [
      {
        id: "log_1",
        operatorId: "admin_dev_1",
        operatorName: "Dr. Arthur Vance",
        action: "SYSTEM_INITIALIZE",
        target: "System",
        timestamp: new Date().toISOString(),
        description: "EduSphere AI system database initialized successfully."
      }
    ]);
  }
  getNotifications() {
    return this.getStorageItem("db_notifications", [
      {
        id: "notif_1",
        title: "Semester 6 Exams Schedule",
        description: "The official timetable for Semester 6 finals has been uploaded.",
        date: "2026-05-28",
        targetRole: "All",
        targetUid: ""
      },
      {
        id: "notif_2",
        title: "Fee Reminder - Dues Pending",
        description: "Please clear pending semester fee balances before June 15th to avoid penalties.",
        date: "2026-05-29",
        targetRole: "Student",
        targetUid: "student_cs_1"
      }
    ]);
  }

  saveStudents(data: any[]) {
    this.setStorageItem("db_students", data);
    this.syncCollectionToFirestore("students", data);
  }
  saveAttendance(data: any[]) {
    this.setStorageItem("db_attendance", data);
    this.syncCollectionToFirestore("attendance", data);
  }
  saveAcademics(data: any[]) {
    this.setStorageItem("db_academics", data);
    this.syncCollectionToFirestore("academics", data);
  }
  saveFees(data: any[]) {
    this.setStorageItem("db_fees", data);
    this.syncCollectionToFirestore("fees", data);
  }
  savePlacements(data: any[]) {
    this.setStorageItem("db_placements", data);
    this.syncCollectionToFirestore("placements", data);
  }
  saveLogs(data: any[]) {
    this.setStorageItem("db_logs", data);
    this.syncCollectionToFirestore("logs", data);
  }
  saveNotifications(data: any[]) {
    this.setStorageItem("db_notifications", data);
    this.syncCollectionToFirestore("notifications", data);
  }
}

export const localDb = new LocalDbService();

// Firebase Auth mock state
export interface AuthUser {
  uid: string;
  email: string;
  role: string;
  displayName: string;
  department: string;
}

export const getAuthUser = (): AuthUser | null => {
  if (typeof window === "undefined") return null;
  const user = localStorage.getItem("auth_user");
  return user ? JSON.parse(user) : null;
};

export const loginUser = (email: string, role: string): AuthUser | null => {
  const users = localDb.getUsers();
  const matched = users.find((u) => u.email === email && u.role === role);
  if (matched) {
    const authData: AuthUser = {
      uid: matched.uid,
      email: matched.email,
      role: matched.role,
      displayName: matched.displayName,
      department: matched.department
    };
    localStorage.setItem("auth_user", JSON.stringify(authData));
    return authData;
  }
  return null;
};

export const logoutUser = (): void => {
  localStorage.removeItem("auth_user");
};
