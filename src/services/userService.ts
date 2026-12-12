import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';

import type { Role } from '@/config/auth';
import { db } from '@/lib/firebase';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  role: Role;
  createdAt: Timestamp | null;
  lastLoginAt: Timestamp | null;
}

function requireDb() {
  if (!db) throw new Error('Firebase is not configured.');
  return db;
}

/**
 * Creates the user's profile on first login (always as role "user"),
 * or refreshes their name/photo/last-login on later logins.
 * The role is never written by the client after creation; Firestore rules
 * enforce this, so a user cannot promote themselves to admin.
 */
export async function upsertUserProfile(user: User): Promise<UserProfile> {
  const firestore = requireDb();
  const ref = doc(firestore, 'users', user.uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    await setDoc(ref, {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      role: 'user',
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    });
  } else {
    await updateDoc(ref, {
      displayName: user.displayName,
      photoURL: user.photoURL,
      lastLoginAt: serverTimestamp(),
    });
  }

  const fresh = await getDoc(ref);
  return fresh.data() as UserProfile;
}

/** Admin only (enforced by Firestore rules). */
export async function listUsers(): Promise<UserProfile[]> {
  const firestore = requireDb();
  const snap = await getDocs(query(collection(firestore, 'users'), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => d.data() as UserProfile);
}

/** Admin only (enforced by Firestore rules). */
export async function setUserRole(uid: string, role: Role): Promise<void> {
  await updateDoc(doc(requireDb(), 'users', uid), { role });
}
