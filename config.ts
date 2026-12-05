import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

// Your web app's Firebase configuration
export const firebaseConfig = {
  apiKey: "AIzaSyDZcZBDM_xZVfvwrB0IHjxIc8DoB6Xj4gY",
  authDomain: "smart-build-app.firebaseapp.com",
  projectId: "smart-build-app",
  storageBucket: "smart-build-app.firebasestorage.app",
  messagingSenderId: "420641384470",
  appId: "1:420641384470:web:846f5362b0ed7a868fed37",
  measurementId: "G-6LXEZ85TLL"
};

// Initialize Firebase (singleton safe)
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Cloud Firestore database
export const db = getFirestore(app);

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Initialize Firebase Analytics with safety check
export let analytics: ReturnType<typeof getAnalytics> | null = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
      console.log("Firebase Analytics initialized");
    }
  }).catch((err) => {
    console.warn("Firebase Analytics not supported in this environment:", err);
  });
}
