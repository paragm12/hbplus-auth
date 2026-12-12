import { ALLOWED_DOMAIN } from '@/config/auth';

/**
 * Returns true only when `email` belongs exactly to `domain`.
 *
 * - Case-insensitive and whitespace tolerant.
 * - Requires exactly one "@" and a non-empty local part.
 * - Matches the full domain after "@", so look-alikes are rejected:
 *     user@hbplus.fit            -> allowed
 *     user@hbplus.fit.evil.com   -> rejected
 *     user@evilhbplus.fit        -> rejected
 *     user@sub.hbplus.fit        -> rejected (subdomains are not the official domain)
 */
export function isAllowedEmail(
  email: string | null | undefined,
  domain: string = ALLOWED_DOMAIN,
): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const parts = normalized.split('@');
  if (parts.length !== 2) return false;
  const [local, host] = parts;
  return local.length > 0 && host === domain.toLowerCase();
}
