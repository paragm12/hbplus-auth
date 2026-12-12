// Web: Firebase's default browser persistence (IndexedDB) keeps the session.
// Firebase stores and refreshes ID tokens itself; the app never copies tokens
// into localStorage or cookies.
import { getApp, getApps, initializeApp } from 'firebase/app';
import { browserLocalPersistence, getAuth, setPersistence, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

import { firebaseConfig, isFirebaseConfigured } from '@/config/firebaseConfig';

let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
  void setPersistence(auth, browserLocalPersistence);
  db = getFirestore(app);
}

export { auth, db };
