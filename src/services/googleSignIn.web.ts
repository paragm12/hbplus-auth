import { GoogleAuthProvider, signInWithPopup, type User } from 'firebase/auth';

import { HOSTED_DOMAIN_HINT } from '@/config/auth';
import { auth } from '@/lib/firebase';

/**
 * Web: Google sign-in via Firebase's popup flow.
 * `hd` asks Google to show only accounts from the allowed Workspace domain.
 * It is a UI hint only; the real check happens after sign-in (see AuthContext).
 */
export function useGoogleSignIn() {
  const signIn = async (): Promise<User | null> => {
    if (!auth) throw new Error('Firebase is not configured.');
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
      prompt: 'select_account',
      ...(HOSTED_DOMAIN_HINT ? { hd: HOSTED_DOMAIN_HINT } : {}),
    });
    const { user } = await signInWithPopup(auth, provider);
    return user;
  };

  return { ready: true, signIn };
}

/** Web: Firebase's signOut already ends the session; nothing extra to clear. */
export async function signOutGoogle() {}
