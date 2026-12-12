import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { GoogleAuthProvider, signInWithCredential, type User } from 'firebase/auth';

import { HOSTED_DOMAIN_HINT } from '@/config/auth';
import { googleClientIds } from '@/config/firebaseConfig';
import { auth } from '@/lib/firebase';

// The Web client ID makes Google issue an ID token whose audience Firebase
// accepts. `hostedDomain` limits the account picker to the allowed domain
// (UI hint only; the real check happens after sign-in in AuthContext).
GoogleSignin.configure({
  webClientId: googleClientIds.web,
  iosClientId: googleClientIds.ios,
  hostedDomain: HOSTED_DOMAIN_HINT,
});

/**
 * Android / iOS: native Google Sign-In, then exchange the Google ID token for a
 * Firebase session. The ID token is used once and never stored by the app.
 */
export function useGoogleSignIn() {
  const signIn = async (): Promise<User | null> => {
    if (!auth) throw new Error('Firebase is not configured.');
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      // Always show the account picker so a rejected user can pick another account.
      await GoogleSignin.signOut().catch(() => undefined);
      const response = await GoogleSignin.signIn();
      if (!isSuccessResponse(response)) return null; // cancelled

      const { idToken } = response.data;
      if (!idToken) throw new Error('Google did not return an ID token.');
      const { user } = await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
      return user;
    } catch (e) {
      if (isErrorWithCode(e) && e.code === statusCodes.SIGN_IN_CANCELLED) return null;
      if (isErrorWithCode(e) && e.code === statusCodes.IN_PROGRESS) return null;
      throw e;
    }
  };

  return { ready: true, signIn };
}

/** Also clear the native Google session on logout. */
export async function signOutGoogle() {
  await GoogleSignin.signOut().catch(() => undefined);
}
