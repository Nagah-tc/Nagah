import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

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

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || undefined);
export const auth = getAuth(app);
export const storage = getStorage(app);
export default app;
