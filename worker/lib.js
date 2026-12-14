export const ALPHA = '23456789BCDFGHJKMNPQRSTVWXYZ';
const enc = new TextEncoder();

export const json = (status, body, extra = {}) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra },
});

export const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
export const sha256hex = async (s) => hex(await crypto.subtle.digest('SHA-256', typeof s === 'string' ? enc.encode(s) : s));

/** Constant-time string equality (compares SHA-256 digests byte by byte). */
export async function safeEqual(a, b) {
  const [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(String(a))), crypto.subtle.digest('SHA-256', enc.encode(String(b)))]);
  const xa = new Uint8Array(x), ya = new Uint8Array(y); let d = 0;
  for (let i = 0; i < xa.length; i++) d |= xa[i] ^ ya[i];
  return d === 0;
}

export async function hmacHex(key, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
}

export function randomCode(n) {
  const b = crypto.getRandomValues(new Uint8Array(n));
  // 252 is the largest multiple of 28 below 256, so the draw is unbiased
  let out = '';
  for (let i = 0; i < n; i++) { let v = b[i]; while (v >= 252) v = crypto.getRandomValues(new Uint8Array(1))[0]; out += ALPHA[v % 28]; }
  return out;
}
export const randomId = (prefix) => prefix + randomCode(10).toLowerCase();

export async function readJson(request, max = 16384) {
  const text = await request.text();
  if (text.length > max) throw new Error('too_large');
  return text ? JSON.parse(text) : {};
}

const COLOURS = ['Blue', 'Red', 'Green', 'Gold', 'Violet', 'Amber', 'Teal', 'Coral', 'Silver', 'Indigo'];
const ANIMALS = ['Heron', 'Fox', 'Newt', 'Finch', 'Otter', 'Hare', 'Wren', 'Seal', 'Moth', 'Crane'];
/** Friendly alias from a running number. Not a name, not derived from the child. */
export const aliasFor = (n) => `${COLOURS[(n - 1) % 10]} ${ANIMALS[Math.floor((n - 1) / 10) % 10]} ${n}`;
