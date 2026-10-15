import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// Configuration for Firebase
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAR6ssWSP-3J-9GYruejq2grgVAIGQHD1M",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "gymflow-a88a1.firebaseapp.com",
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "https://gymflow-a88a1-default-rtdb.firebaseio.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "gymflow-a88a1",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "gymflow-a88a1.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "498433569409",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:498433569409:web:b421f5891918b977c05380",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-THCYZZ4K47",
};

// Initialize Firebase safely
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const database = getDatabase(app);

export { app, auth, database, firebaseConfig };
