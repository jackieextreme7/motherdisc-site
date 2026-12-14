import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { handleGame } from '../worker/game.js';
import { handleEdu } from '../worker/edu.js';
import { memDb } from '../worker/memdb.js';

const KEY1 = 'k1-' + 'a'.repeat(40), KEY2 = 'k2-' + 'b'.repeat(40);
const env = { SUPABASE_URL: 'https://x.supabase.co', SUPABASE_SECRET_KEY: 'sb_secret_test', MW_KEY_1: KEY1, MW_KEY_2: KEY2 };
const BASE = 'https://site.test';

function rig() {
  let t = 1_800_000_000_000; const now = () => t;
  const db = memDb(now);
  // fake Supabase Auth: two invited teachers
  const users = { 'a@school.test|pw-a': 'user-a', 'b@school.test|pw-b': 'user-b' };
  const fetchImpl = async (u, init) => {
    const url = String(u); const body = init.body ? JSON.parse(init.body) : {};
    const R = (s, o) => new Response(JSON.stringify(o), { status: s });
    if (url.includes('grant_type=password')) { const id = users[`${body.email}|${body.password}`]; return id ? R(200, { access_token: 'at-' + id, refresh_token: 'rt-' + id }) : R(400, {}); }
    if (url.includes('grant_type=refresh_token')) return body.refresh_token.startsWith('rt-') ? R(200, { access_token: 'at-' + body.refresh_token.slice(3), refresh_token: body.refresh_token }) : R(400, {});
    if (url.endsWith('/user')) { const a = (init.headers.authorization || '').replace('Bearer ', ''); return a.startsWith('at-') ? R(200, { id: a.slice(3), email: a.slice(3) + '@school.test' }) : R(401, {}); }
    return R(404, {});
  };
  return { db, now, advance: (ms) => { t += ms; }, fetchImpl };
}
const nonce = () => crypto.randomBytes(16).toString('hex');
function gameReq(r, method, path, body, { key = KEY1, ts, n, headers = {} } = {}) {
  const raw = body === undefined ? undefined : JSON.stringify(body);
  const req = new Request(BASE + path, { method, body: raw, headers: { 'x-mw-key': key, 'x-mw-timestamp': String(ts ?? Math.floor(r.now() / 1000)), 'x-mw-nonce': n ?? nonce(), 'content-type': 'application/json', ...headers } });
  return handleGame(req, env, r.db, r.now);
}
const eduReq = (r, method, path, body, cookie) => handleEdu(new Request(BASE + '/api/edu/v1' + path, { method, body: body === undefined ? undefined : JSON.stringify(body), headers: { 'content-type': 'application/json', 'x-requested-with': 'fetch', origin: BASE, ...(cookie ? { cookie } : {}) } }), env, { db: r.db, fetchImpl: r.fetchImpl, now: r.now });
async function login(r, email = 'a@school.test', password = 'pw-a') {
  const res = await eduReq(r, 'POST', '/login', { email, password });
  return { res, cookie: (res.headers.getSetCookie?.() || []).map((c) => c.split(';')[0]).join('; ') };
}
async function mkSession(r, cookie) { const res = await eduReq(r, 'POST', '/sessions', { lessonId: '01' }, cookie); return res.json(); }

test('game API rejects missing/wrong key, stale timestamp, replayed nonce', async () => {
  const r = rig();
  assert.equal((await gameReq(r, 'POST', '/game/v1/join/validate', { userId: 1, code: 'ABC234' }, { key: 'nope' })).status, 401);
  const stale = await gameReq(r, 'POST', '/game/v1/join/validate', { userId: 1, code: 'ABC234' }, { ts: Math.floor(r.now() / 1000) - 120 });
  assert.equal((await stale.json()).reason, 'stale_timestamp');
  const n = nonce();
  await gameReq(r, 'POST', '/game/v1/join/validate', { userId: 1, code: 'ABC234' }, { n });
  const again = await gameReq(r, 'POST', '/game/v1/join/validate', { userId: 1, code: 'ABC234' }, { n });
  assert.equal((await again.json()).reason, 'replayed_nonce');
  assert.equal((await gameReq(r, 'POST', '/game/v1/join/validate', {}, { n: 'zz' })).status, 401);
});

test('both rotation keys work; a short key configured on the server never authenticates', async () => {
  const r = rig();
  assert.notEqual((await gameReq(r, 'POST', '/game/v1/join/validate', { userId: 1, code: 'ABC234' }, { key: KEY2 })).status, 401);
  const short = { ...env, MW_KEY_1: 'short' };
  const res = await handleGame(new Request(BASE + '/game/v1/join/validate', { method: 'POST', body: '{}', headers: { 'x-mw-key': 'short', 'x-mw-timestamp': String(Math.floor(r.now() / 1000)), 'x-mw-nonce': nonce() } }), short, r.db, r.now);
  assert.equal(res.status, 401);
});

test('HMAC variant is accepted too', async () => {
  const r = rig(); const body = JSON.stringify({ userId: 5, code: 'ZZZZZZ' }); const ts = String(Math.floor(r.now() / 1000)), n = nonce();
  const sha = crypto.createHash('sha256').update(body).digest('hex');
  const sig = crypto.createHmac('sha256', KEY1).update(['POST', '/game/v1/join/validate', ts, n, sha].join('\n')).digest('hex');
  const res = await handleGame(new Request(BASE + '/game/v1/join/validate', { method: 'POST', body, headers: { 'x-mw-key-id': '1', 'x-mw-signature': sig, 'x-mw-timestamp': ts, 'x-mw-nonce': n } }), env, r.db, r.now);
  assert.equal(res.status, 404); // authenticated, but no such class
});

test('teacher: login, create class, student joins with the code, ticket works once', async () => {
  const r = rig(); const { cookie } = await login(r);
  const made = await mkSession(r, cookie);
  assert.match(made.code, /^[23456789BCDFGHJKMNPQRSTVWXYZ]{6}$/);
  const join = await (await gameReq(r, 'POST', '/game/v1/join/validate', { userId: 1001, code: made.code.toLowerCase() })).json();
  assert.equal(join.ok, true); assert.equal(join.requireApproval, false); assert.equal(join.route.reservedServerId, null);
  assert.equal(join.sessionSpec.lessonId, '01'); assert.ok(!('teacherUserId' in join.sessionSpec));
  assert.match(join.alias, /^[A-Z][a-z]+ [A-Z][a-z]+ \d+$/);
  const bad = await gameReq(r, 'POST', '/game/v1/ticket/redeem', { ticket: join.ticket, userId: 999 });
  assert.equal(bad.status, 404);
  const good = await (await gameReq(r, 'POST', '/game/v1/ticket/redeem', { ticket: join.ticket, userId: 1001 })).json();
  assert.equal(good.role, 'student'); assert.equal(good.alias, join.alias);
  assert.equal((await gameReq(r, 'POST', '/game/v1/ticket/redeem', { ticket: join.ticket, userId: 1001 })).status, 404);
});

test('wrong codes: generic not_available, then rate limited after 5 failures per user', async () => {
  const r = rig();
  for (let i = 0; i < 5; i++) { const x = await gameReq(r, 'POST', '/game/v1/join/validate', { userId: 7, code: 'BBBBBB' }); assert.equal(x.status, 404); assert.deepEqual(await x.json(), { ok: false, reason: 'not_available' }); }
  const x = await gameReq(r, 'POST', '/game/v1/join/validate', { userId: 7, code: 'BBBBBB' });
  assert.equal(x.status, 429); assert.ok(x.headers.get('retry-after'));
});

test('teacher commands reach the game by polling; lock stops joins; rotateCode replaces the code; end blocks everything', async () => {
  const r = rig(); const { cookie } = await login(r); const s = await mkSession(r, cookie);
  const cmd = (type, extra = {}) => eduReq(r, 'POST', `/sessions/${s.id}/command`, { type, ...extra }, cookie);
  await cmd('start'); await cmd('remove', { alias: 'Blue Heron 1' });
  const poll = await (await gameReq(r, 'GET', `/game/v1/sessions/${s.id}/commands?after=0`)).json();
  assert.deepEqual(poll.commands.map((c) => c.type), ['start', 'remove']);
  assert.deepEqual((await (await gameReq(r, 'GET', `/game/v1/sessions/${s.id}/commands?after=1`)).json()).commands.map((c) => c.seq), [2]);
  await cmd('lock');
  assert.equal((await gameReq(r, 'POST', '/game/v1/join/validate', { userId: 2, code: s.code })).status, 404);
  await cmd('unlock');
  const rot = await (await cmd('rotateCode')).json();
  assert.notEqual(rot.code, s.code);
  assert.equal((await gameReq(r, 'POST', '/game/v1/join/validate', { userId: 3, code: s.code })).status, 404);
  assert.equal((await gameReq(r, 'POST', '/game/v1/join/validate', { userId: 3, code: rot.code })).status, 200);
  await cmd('end');
  assert.equal((await cmd('start')).status, 410);
  assert.equal((await gameReq(r, 'GET', `/game/v1/sessions/${s.id}/spec`)).status, 410);
  assert.equal((await gameReq(r, 'POST', '/game/v1/join/validate', { userId: 4, code: rot.code })).status, 404);
  assert.equal((await (await gameReq(r, 'GET', `/game/v1/sessions/${s.id}/commands?after=0`)).json()).state, 'ended');
});

test('heartbeat stores only allowed aggregates; teacher sees progress and a stale flag', async () => {
  const r = rig(); const { cookie } = await login(r); const s = await mkSession(r, cookie);
  await gameReq(r, 'POST', `/game/v1/sessions/${s.id}/heartbeat`, { playersPresent: 3, clockRemainingSec: 600, activity: { id: 'x', state: 'running', started: 3, finished: 1, correctFirstTry: 1, attempts: 4, hintsHist: [1, 2], medianSec: 50, studentName: 'Alice' }, choices: { 'feeling:calm': 2, 'bad key!': 9 }, userId: 123, note: 'free text' });
  const st = await (await eduReq(r, 'GET', `/sessions/${s.id}`, undefined, cookie)).json();
  assert.equal(st.connected, true); assert.equal(st.progress.activity.started, 3);
  assert.deepEqual(st.progress.choices, { 'feeling:calm': 2 });
  assert.ok(!JSON.stringify(st).includes('Alice') && !JSON.stringify(st).includes('123') && !JSON.stringify(st).includes('free text'));
  r.advance(25_000);
  assert.equal((await (await eduReq(r, 'GET', `/sessions/${s.id}`, undefined, cookie)).json()).connected, false);
});

test('roster events build the live player list (aliases only)', async () => {
  const r = rig(); const { cookie } = await login(r); const s = await mkSession(r, cookie);
  await gameReq(r, 'POST', `/game/v1/sessions/${s.id}/roster`, { events: [{ event: 'join', alias: 'Red Fox 1' }, { event: 'join', alias: 'Blue Heron 2' }, { event: 'leave', alias: 'Red Fox 1' }, { event: 'evil', alias: 'x' }] });
  assert.deepEqual((await (await eduReq(r, 'GET', `/sessions/${s.id}`, undefined, cookie)).json()).players, ['Blue Heron 2']);
});

test('teacher isolation, sign-in required, CSRF header, bad login, login rate limit', async () => {
  const r = rig(); const a = await login(r); const s = await mkSession(r, a.cookie);
  assert.equal((await eduReq(r, 'GET', '/sessions', undefined)).status, 401);
  const b = await login(r, 'b@school.test', 'pw-b');
  assert.equal((await eduReq(r, 'GET', `/sessions/${s.id}`, undefined, b.cookie)).status, 404);
  assert.equal((await eduReq(r, 'POST', `/sessions/${s.id}/command`, { type: 'end' }, b.cookie)).status, 404);
  const noHeader = await handleEdu(new Request(BASE + '/api/edu/v1/sessions', { method: 'POST', body: '{"lessonId":"01"}', headers: { cookie: a.cookie, origin: BASE } }), env, { db: r.db, fetchImpl: r.fetchImpl, now: r.now });
  assert.equal(noHeader.status, 403);
  const foreign = await handleEdu(new Request(BASE + '/api/edu/v1/sessions', { method: 'POST', body: '{"lessonId":"01"}', headers: { cookie: a.cookie, origin: 'https://evil.test', 'x-requested-with': 'fetch' } }), env, { db: r.db, fetchImpl: r.fetchImpl, now: r.now });
  assert.equal(foreign.status, 403);
  assert.equal((await login(r, 'a@school.test', 'wrong')).res.status, 401);
  for (let i = 0; i < 10; i++) await login(r, 'a@school.test', 'wrong');
  assert.equal((await login(r)).res.status, 429);
});

test('session cookie is HttpOnly, Secure, SameSite=Strict; unknown lesson is refused', async () => {
  const r = rig(); const { res, cookie } = await login(r);
  for (const c of res.headers.getSetCookie()) assert.match(c, /HttpOnly; Secure; SameSite=Strict/);
  assert.equal((await eduReq(r, 'POST', '/sessions', { lessonId: '99' }, cookie)).status, 400);
});

test('idempotent requestId returns the first response', async () => {
  const r = rig(); const { cookie } = await login(r); const s = await mkSession(r, cookie);
  const rid = crypto.randomUUID();
  const one = await (await gameReq(r, 'POST', '/game/v1/join/validate', { userId: 55, code: s.code, requestId: rid })).json();
  const two = await (await gameReq(r, 'POST', '/game/v1/join/validate', { userId: 55, code: s.code, requestId: rid })).json();
  assert.equal(one.ticket, two.ticket);
});
