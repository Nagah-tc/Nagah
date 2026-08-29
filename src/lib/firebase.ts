import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, initializeFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { getStorage, FirebaseStorage } from 'firebase/storage';

// Firebase configuration from firebase-applet-config.json
export const firebaseConfig = {
  projectId: "booming-list-379600",
  appId: "1:303545128372:web:78e42daefeec4d43df0ee1",
  apiKey: "AIzaSyBHYfOMGYzfI0YVOgjWc9O-qdgxENy0oD4",
  authDomain: "booming-list-379600.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-nagahms-44b6deb5-5b09-4e62-a58f-790b1ca94573",
  storageBucket: "booming-list-379600.firebasestorage.app",
  messagingSenderId: "303545128372",
  measurementId: "",
  oAuthClientId: "303545128372-rca45auh51sii7416n6e44ckdj5hme2o.apps.googleusercontent.com"
};

export const app: FirebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();

function initDb(): Firestore {
  try {
    if (firebaseConfig.firestoreDatabaseId) {
      try {
        return getFirestore(app, firebaseConfig.firestoreDatabaseId);
      } catch {
        return initializeFirestore(app, {}, firebaseConfig.firestoreDatabaseId);
      }
    }
    return getFirestore(app);
  } catch (err) {
    console.warn('[Firebase] Firestore init error, attempting fallback:', err);
    try {
      return initializeFirestore(app, {});
    } catch {
      try {
        return getFirestore(app);
      } catch (fallbackErr) {
        console.warn('[Firebase] Firestore fallback failed:', fallbackErr);
        return null as unknown as Firestore;
      }
    }
  }
}

function initAuth(): Auth {
  try {
    return getAuth(app);
  } catch (err) {
    console.warn('[Firebase] Auth init error:', err);
    return null as unknown as Auth;
  }
}

function initStorage(): FirebaseStorage {
  try {
    return getStorage(app);
  } catch (err) {
    console.warn('[Firebase] Storage init error:', err);
    return null as unknown as FirebaseStorage;
  }
}

export const db: Firestore = initDb();
export const auth: Auth = initAuth();
export const storage: FirebaseStorage = initStorage();

export default app;
