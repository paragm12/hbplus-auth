/**
 * Maps Firebase / OAuth errors to short user-facing messages.
 * Returns an empty string for user-initiated cancellations (show nothing).
 */
export function getAuthErrorMessage(error: unknown): string {
  const code = (error as { code?: string } | null)?.code ?? '';

  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
    case 'auth/user-cancelled':
      return '';
    case 'auth/popup-blocked':
      return 'Your browser blocked the sign-in popup. Please allow popups and try again.';
    case 'auth/network-request-failed':
    case 'unavailable':
      return 'Network error. Check your connection and try again.';
    case 'auth/unauthorized-domain':
      return 'This site is not authorised for sign-in. Add it under Firebase Auth → Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'Google sign-in is not enabled for this project.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Contact your administrator.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'permission-denied':
      return 'Access restricted. Please login using your official domain email.';
    default:
      return 'Something went wrong while signing in. Please try again.';
  }
}
