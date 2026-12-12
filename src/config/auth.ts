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

/**
 * Google's `hd` (hosted domain) hint only works for Google Workspace domains.
 * For public domains (used for local testing) we leave it out; the real
 * domain check after sign-in still applies either way.
 */
const PUBLIC_EMAIL_DOMAINS = ['gmail.com', 'googlemail.com'];
export const HOSTED_DOMAIN_HINT: string | undefined = PUBLIC_EMAIL_DOMAINS.includes(ALLOWED_DOMAIN)
  ? undefined
  : ALLOWED_DOMAIN;

export const DOMAIN_RESTRICTED_MESSAGE =
  'Access restricted. Please login using your official domain email.';

export type Role = 'admin' | 'user';
