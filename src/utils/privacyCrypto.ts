/**
 * Local privacy lock hashing helpers using Web Crypto API (SHA-256 + random salt).
 * Plaintext PINs are never persisted to storage or backups.
 */

const ITERATION_ROUNDS = 12000;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function generatePrivacySalt(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    throw new Error('Secure random generator is unavailable on this device.');
  }
  return bytesToHex(bytes);
}

export async function hashPrivacyPin(pin: string, salt: string): Promise<string> {
  const cleanPin = pin.trim();
  if (!/^\d{4,6}$/.test(cleanPin)) {
    throw new Error('PIN must be 4 to 6 digits.');
  }

  if (
    typeof crypto === 'undefined' ||
    !crypto.subtle ||
    typeof crypto.subtle.digest !== 'function'
  ) {
    throw new Error('Secure hashing is unavailable in this environment.');
  }

  const encoder = new TextEncoder();
  let material = encoder.encode(`wai-privacy:${salt}:${cleanPin}`);
  let digest = await crypto.subtle.digest('SHA-256', material);

  // Key stretching via iterated SHA-256 rounds (fast on mobile, slows offline guessing)
  for (let i = 1; i < ITERATION_ROUNDS; i++) {
    const prev = new Uint8Array(digest);
    const combined = new Uint8Array(prev.length + salt.length);
    combined.set(prev, 0);
    combined.set(encoder.encode(salt), prev.length);
    digest = await crypto.subtle.digest('SHA-256', combined);
  }

  return bytesToHex(new Uint8Array(digest));
}

export async function verifyPrivacyPin(
  pin: string,
  expectedHash: string | null,
  salt: string | null
): Promise<boolean> {
  if (!expectedHash || !salt) return false;
  const cleanPin = pin.trim();
  if (!/^\d{4,6}$/.test(cleanPin)) return false;
  try {
    const computed = await hashPrivacyPin(cleanPin, salt);
    return timingSafeEqual(computed, expectedHash);
  } catch {
    return false;
  }
}
