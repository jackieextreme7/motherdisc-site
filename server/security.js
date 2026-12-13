// Cryptographic helpers: password hashing, opaque tokens, constant-time
// comparison, and a small in-memory rate limiter.
import crypto from 'node:crypto';

const SCRYPT = { N: 1 << 15, r: 8, p: 1, keylen: 32 };

export function randomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('base64url');
}

// Tokens are stored only as SHA-256 digests, so a leaked data file does not
// hand out live sessions or invites.
export function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  if (x.length !== y.length) return false;
  return crypto.timingSafeEqual(x, y);
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const { N, r, p, keylen } = SCRYPT;
  const key = crypto.scryptSync(password, salt, keylen, { N, r, p, maxmem: 128 * N * r * 2 });
  return `scrypt$${N}$${r}$${p}$${salt.toString('base64url')}$${key.toString('base64url')}`;
}

export function verifyPassword(password, stored) {
  const parts = String(stored).split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const [N, r, p] = parts.slice(1, 4).map(Number);
  const salt = Buffer.from(parts[4], 'base64url');
  const expected = Buffer.from(parts[5], 'base64url');
  let key;
  try {
    key = crypto.scryptSync(password, salt, expected.length, { N, r, p, maxmem: 128 * N * r * 2 });
  } catch {
    return false;
  }
  return crypto.timingSafeEqual(key, expected);
}

// A hash to verify against when the account does not exist, so the response
// time does not reveal which emails are registered.
export const DUMMY_HASH = hashPassword(randomToken());

export function hmacHex(secret, message) {
  return crypto.createHmac('sha256', secret).update(message).digest('hex');
}

// Fixed-window limiter keyed by an arbitrary string.
export function createLimiter({ limit, windowMs, now = Date.now }) {
  const hits = new Map();
  function entry(key) {
    const t = now();
    let e = hits.get(key);
    if (!e || t >= e.resetAt) {
      e = { count: 0, resetAt: t + windowMs };
      hits.set(key, e);
    }
    return e;
  }
  return {
    blocked: (key) => entry(key).count >= limit,
    hit: (key) => {
      entry(key).count += 1;
    },
    reset: (key) => hits.delete(key),
    sweep() {
      const t = now();
      for (const [k, e] of hits) if (t >= e.resetAt) hits.delete(k);
    },
  };
}

// Join codes: no vowels (so no accidental words), no look-alike characters.
// Same alphabet as the MASTERWORKS classroom contract (28 symbols).
const CODE_ALPHABET = '23456789BCDFGHJKMNPQRSTVWXYZ';
export const CODE_LENGTH = 6;

export function randomCode(length = CODE_LENGTH) {
  let out = '';
  for (let i = 0; i < length; i += 1) out += CODE_ALPHABET[crypto.randomInt(CODE_ALPHABET.length)];
  return out;
}

export function normaliseCode(input) {
  return String(input || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 12);
}
