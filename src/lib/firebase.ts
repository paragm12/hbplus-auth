// Native (Android / iOS): persist the Firebase session in AsyncStorage.
// Firebase stores and refreshes ID tokens itself; the app never handles them.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, type Auth } from 'firebase/auth';
// The React Native build of firebase/auth exports getReactNativePersistence,
// but the default typings do not declare it.
// @ts-expect-error -- see comment above
import { getReactNativePersistence } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

import { firebaseConfig, isFirebaseConfigured } from '@/config/firebaseConfig';

let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  const existing = getApps().length > 0;
  const app = existing ? getApp() : initializeApp(firebaseConfig);
  auth = existing
    ? getAuth(app)
    : initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
  db = getFirestore(app);
}

export { auth, db };
