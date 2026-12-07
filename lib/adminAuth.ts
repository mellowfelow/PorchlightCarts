import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';
import { kvGet, kvSet } from './redis';

const CLAIMED_PASSCODE_KEY = 'porchlight:admin_passcode_hash';

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyHashedPasscode(passcode: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

// Self-serve "claim a passcode" is a preview/local convenience only. In a real
// production deployment with no ADMIN_PASSCODE set yet, the portal must show a
// "not configured" message instead of inviting any visitor to claim ownership.
function isProductionEnv(): boolean {
  return process.env.VERCEL_ENV === 'production';
}

export async function getAdminAuthStatus(): Promise<{
  configuredViaEnv: boolean;
  claimed: boolean;
  needsSetup: boolean;
  setupLocked: boolean;
}> {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    return { configuredViaEnv: true, claimed: true, needsSetup: false, setupLocked: false };
  }
  const claimedHash = await kvGet(CLAIMED_PASSCODE_KEY);
  const claimed = Boolean(claimedHash);
  if (!claimed && isProductionEnv()) {
    // Production, nobody has claimed it, and self-serve claiming is disabled here:
    // report "not configured" rather than opening the claim form to the public.
    return { configuredViaEnv: false, claimed: false, needsSetup: false, setupLocked: true };
  }
  return { configuredViaEnv: false, claimed, needsSetup: !claimed, setupLocked: false };
}

/**
 * One-time bootstrap route helper: lets the store owner claim a server-hashed passcode
 * in preview/local environments before ADMIN_PASSCODE is set in Secrets.
 * Permanently locks itself once claimed, whenever process.env.ADMIN_PASSCODE is set,
 * and is refused outright in production (set ADMIN_PASSCODE there instead).
 */
export async function claimInitialAdminPasscode(
  passcode: string
): Promise<{ ok: boolean; error?: string }> {
  if (isProductionEnv()) {
    return {
      ok: false,
      error: 'Self-serve passcode setup is disabled in production. Set ADMIN_PASSCODE in your deployment environment variables.',
    };
  }
  const status = await getAdminAuthStatus();
  if (status.configuredViaEnv || status.claimed) {
    return { ok: false, error: 'Admin passcode is already configured.' };
  }
  const clean = passcode.trim();
  if (clean.length < 6) {
    return { ok: false, error: 'Passcode must be at least 6 characters.' };
  }
  await kvSet(CLAIMED_PASSCODE_KEY, hashPasscode(clean));
  return { ok: true };
}

/**
 * Verifies X-Admin-Passcode header against server-only ADMIN_PASSCODE env var
 * (or the one-time claimed scrypt hash if env var is unset).
 */
export async function checkAdminPasscode(
  request: NextRequest
): Promise<{ authorized: boolean; needsSetup?: boolean; setupLocked?: boolean }> {
  const provided = request.headers.get('x-admin-passcode')?.trim() || '';
  const envPass = process.env.ADMIN_PASSCODE?.trim();

  if (envPass) {
    if (!provided) return { authorized: false };
    return { authorized: safeEqualString(provided, envPass) };
  }

  const claimedHash = await kvGet(CLAIMED_PASSCODE_KEY);
  if (!claimedHash) {
    if (isProductionEnv()) {
      return { authorized: false, setupLocked: true };
    }
    return { authorized: false, needsSetup: true };
  }

  if (!provided) return { authorized: false };
  return { authorized: verifyHashedPasscode(provided, claimedHash) };
}
