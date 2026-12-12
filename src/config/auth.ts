/**
 * Authentication policy.
 *
 * The allowed domain is read from the environment so the same build can be
 * pointed at a different organisation without code changes. It defaults to
 * `hbplus.fit` as required by the brief.
 */
export const ALLOWED_DOMAIN = (process.env.EXPO_PUBLIC_ALLOWED_DOMAIN || 'hbplus.fit')
  .trim()
  .toLowerCase()
  .replace(/^@/, '');

export const DOMAIN_RESTRICTED_MESSAGE =
  'Access restricted. Please login using your official domain email.';

export type Role = 'admin' | 'user';
