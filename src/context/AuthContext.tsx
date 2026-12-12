import { onAuthStateChanged, signOut as firebaseSignOut, type User } from 'firebase/auth';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { DOMAIN_RESTRICTED_MESSAGE, type Role } from '@/config/auth';
import { isFirebaseConfigured } from '@/config/firebaseConfig';
import { auth } from '@/lib/firebase';
import { signOutGoogle, useGoogleSignIn } from '@/services/googleSignIn';
import { upsertUserProfile, type UserProfile } from '@/services/userService';
import { isAllowedEmail } from '@/utils/domain';
import { getAuthErrorMessage } from '@/utils/errors';

type Status = 'loading' | 'signedOut' | 'signedIn';

interface AuthContextValue {
  status: Status;
  user: User | null;
  profile: UserProfile | null;
  role: Role | null;
  isAdmin: boolean;
  /** True while the Google popup / browser flow and post-login checks run. */
  signingIn: boolean;
  /** Ready to start the Google flow (native needs the auth request prepared). */
  canSignIn: boolean;
  error: string | null;
  configured: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>(isFirebaseConfigured ? 'loading' : 'signedOut');
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const google = useGoogleSignIn();
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const rejectSession = useCallback(async (message: string) => {
    setUser(null);
    setProfile(null);
    setStatus('signedOut');
    setError(message);
    await signOutGoogle();
    if (auth) await firebaseSignOut(auth).catch(() => undefined);
  }, []);

  // Single source of truth: every sign-in (and every restored session on app
  // start / page refresh) passes through the same domain gate here.
  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setProfile(null);
        setStatus('signedOut');
        setSigningIn(false);
        return;
      }

      if (!firebaseUser.emailVerified || !isAllowedEmail(firebaseUser.email)) {
        await rejectSession(DOMAIN_RESTRICTED_MESSAGE);
        setSigningIn(false);
        return;
      }

      try {
        const userProfile = await upsertUserProfile(firebaseUser);
        if (!mounted.current) return;
        setUser(firebaseUser);
        setProfile(userProfile);
        setError(null);
        setStatus('signedIn');
      } catch (e) {
        // Firestore rules reject non-domain users too, so a failure here
        // also ends the session instead of granting partial access.
        await rejectSession(getAuthErrorMessage(e));
      } finally {
        setSigningIn(false);
      }
    });
  }, [rejectSession]);

  const signInWithGoogle = useCallback(async () => {
    setError(null);
    setSigningIn(true);
    try {
      const signedIn = await google.signIn();
      // Cancelled: no auth state change will follow, so stop the spinner here.
      if (!signedIn) setSigningIn(false);
      // Otherwise onAuthStateChanged finishes the flow (domain check + profile).
    } catch (e) {
      const message = getAuthErrorMessage(e);
      if (message) setError(message);
      setSigningIn(false);
    }
  }, [google]);

  const signOut = useCallback(async () => {
    setError(null);
    await signOutGoogle();
    if (auth) await firebaseSignOut(auth);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (auth?.currentUser) setProfile(await upsertUserProfile(auth.currentUser));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      profile,
      role: profile?.role ?? null,
      isAdmin: profile?.role === 'admin',
      signingIn,
      canSignIn: google.ready && isFirebaseConfigured,
      error,
      configured: isFirebaseConfigured,
      signInWithGoogle,
      signOut,
      clearError: () => setError(null),
      refreshProfile,
    }),
    [status, user, profile, signingIn, google.ready, error, signInWithGoogle, signOut, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
