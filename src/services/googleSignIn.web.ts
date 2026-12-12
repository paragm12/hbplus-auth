import { GoogleAuthProvider, signInWithPopup, type User } from 'firebase/auth';

import { auth } from '@/lib/firebase';

/**
 * Web: Google sign-in via Firebase's popup flow.
 * Any Google account can be chosen here. The domain is checked after sign-in
 * (see AuthContext), so other accounts see the app's own "Access restricted" error.
 */
export function useGoogleSignIn() {
  const signIn = async (): Promise<User | null> => {
    if (!auth) throw new Error('Firebase is not configured.');
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const { user } = await signInWithPopup(auth, provider);
    return user;
  };

  return { ready: true, signIn };
}

/** Web: Firebase's signOut already ends the session; nothing extra to clear. */
export async function signOutGoogle() {}
