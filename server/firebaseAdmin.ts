import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import * as fs from 'fs';
import * as path from 'path';

let dbId = '(default)';
let configProjectId = '';
try {
  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    if (firebaseConfig.firestoreDatabaseId) {
      dbId = firebaseConfig.firestoreDatabaseId;
    }
    if (firebaseConfig.projectId) {
      configProjectId = firebaseConfig.projectId;
    }
  }
} catch (e) {}

const projectId = (process.env.FIREBASE_PROJECT_ID ? process.env.FIREBASE_PROJECT_ID.replace(/^"|"$/g, '').trim() : undefined) || configProjectId || undefined;
if (projectId) {
  process.env.GCLOUD_PROJECT = projectId;
  process.env.GOOGLE_CLOUD_PROJECT = projectId;
}

const clientEmail = process.env.FIREBASE_CLIENT_EMAIL ? process.env.FIREBASE_CLIENT_EMAIL.replace(/^"|"$/g, '').trim() : undefined;
const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;

let privateKey: string | undefined = undefined;
let isValidKeyFormat = false;

if (rawPrivateKey) {
  let cleaned = rawPrivateKey.trim();
  while ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  cleaned = cleaned.replace(/\\n/g, '\n');
  cleaned = cleaned.replace(/\\\\n/g, '\n');

  const hasBegin = cleaned.includes('-----BEGIN PRIVATE KEY-----') || cleaned.includes('-----BEGIN RSA PRIVATE KEY-----');
  const hasEnd = cleaned.includes('-----END PRIVATE KEY-----') || cleaned.includes('-----END RSA PRIVATE KEY-----');
  isValidKeyFormat = hasBegin && hasEnd && cleaned.length > 200;
  privateKey = cleaned;
}

console.log('Firebase Admin:');
console.log(`Project ID: ${projectId ? 'OK' : 'MISSING'}`);
console.log(`Client Email: ${clientEmail ? 'OK' : 'MISSING'}`);
console.log(`Private Key: ${rawPrivateKey ? 'PRESENT' : 'MISSING'}`);
console.log(`Private Key Format: ${isValidKeyFormat ? 'VALID' : 'INVALID'}`);

let app: any = null;
if (!getApps().length) {
  let initialized = false;
  if (projectId && clientEmail && privateKey && isValidKeyFormat) {
    try {
      app = initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey
        })
      });
      console.log('[Firebase Admin] Initialized with explicit credentials for project:', projectId);
      initialized = true;
    } catch (error: any) {
      console.error('[Firebase Admin] Explicit credentials failed:', error?.message);
    }
  }

  if (!initialized) {
    try {
      const opts = projectId ? { projectId } : {};
      app = initializeApp(opts);
      console.log('[Firebase Admin] Initialized with fallback credentials for project:', projectId || 'default');
    } catch (error: any) {
      console.error('[Firebase Admin] Fallback initialization error:', error?.message);
    }
  }
} else {
  app = getApps()[0];
}

export const adminDiagInfo = {
  projectIdSet: !!projectId,
  clientEmailSet: !!clientEmail,
  privateKeyPresent: !!rawPrivateKey,
  privateKeyValid: isValidKeyFormat,
  dbId
};

let realDb: any = null;
let realAuth: any = null;

if (app) {
  try {
    realDb = getFirestore(app, dbId);
  } catch (err: any) {
    console.error('[Firebase Admin] Failed to instantiate Firestore client:', err?.message || err);
  }
  try {
    realAuth = getAuth(app);
  } catch (err: any) {
    console.error('[Firebase Admin] Failed to instantiate Auth client:', err?.message || err);
  }
}

export const adminDb = new Proxy({} as any, {
  get(target, prop, receiver) {
    if (!realDb) {
      throw new Error('Firebase Admin SDK (Firestore) is not initialized. Please verify your FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY environment variables.');
    }
    const val = Reflect.get(realDb, prop, receiver);
    if (typeof val === 'function') {
      return val.bind(realDb);
    }
    return val;
  }
});

export const adminAuth = new Proxy({} as any, {
  get(target, prop, receiver) {
    if (!realAuth) {
      throw new Error('Firebase Admin SDK (Auth) is not initialized. Please verify your FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY environment variables.');
    }
    const val = Reflect.get(realAuth, prop, receiver);
    if (typeof val === 'function') {
      return val.bind(realAuth);
    }
    return val;
  }
});

