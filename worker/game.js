// /game/v1: called by the MASTERWORKS Roblox server. Contract: docs/api/classroom-v1.md
import { json, safeEqual, hmacHex, sha256hex, randomCode, aliasFor } from './lib.js';

const NA = { ok: false, reason: 'not_available' };
const fail = (status, reason, extra) => json(status, { ok: false, reason }, extra);
const TICKET_TTL_MS = 60_000;
const MAX_BODY = 32768;

async function authenticate(request, env, db, path, body, now) {
  const h = request.headers;
  const nonce = h.get('x-mw-nonce') || '';
  if (!/^[0-9a-f]{16,64}$/i.test(nonce)) return { err: fail(401, 'bad_signature') };
  const ts = Number(h.get('x-mw-timestamp'));
  if (!Number.isFinite(ts)) return { err: fail(401, 'bad_signature') };
  if (Math.abs(Math.floor(now() / 1000) - ts) > 60) return { err: fail(401, 'stale_timestamp') };
  const keys = { 1: env.MW_KEY_1, 2: env.MW_KEY_2 };
  let keyId = null;
  const bearer = h.get('x-mw-key');
  if (bearer) {
    for (const [id, k] of Object.entries(keys)) if (k && k.length >= 32 && await safeEqual(bearer, k)) keyId = id;
  } else if (keys[h.get('x-mw-key-id')] && h.get('x-mw-signature')) {
    const id = h.get('x-mw-key-id');
    const want = await hmacHex(keys[id], [request.method, path, h.get('x-mw-timestamp'), nonce, await sha256hex(body)].join('\n'));
    if (await safeEqual(h.get('x-mw-signature'), want)) keyId = id;
  }
  if (!keyId) return { err: fail(401, 'bad_signature') };
  if (!(await db.addNonce(nonce))) return { err: fail(401, 'replayed_nonce') };
  const wait = await db.rateHit(`key:${keyId}`, 60, 1200);
  if (wait) return { err: fail(429, 'rate_limited', { 'retry-after': String(wait) }) };
  return { keyId };
}

export async function handleGame(request, env, db, now = () => Date.now()) {
  const url = new URL(request.url);
  const path = url.pathname;
  const seg = path.split('/').filter(Boolean).slice(2); // after game/v1
  const raw = await request.text();
  if (raw.length > MAX_BODY) return fail(400, 'bad_request');
  const a = await authenticate(request, env, db, path, raw, now);
  if (a.err) return a.err;

  let j = {};
  try { j = raw ? JSON.parse(raw) : {}; } catch { return fail(400, 'bad_request'); }
  if (typeof j !== 'object' || j === null || Array.isArray(j)) return fail(400, 'bad_request');

  const rid = typeof j.requestId === 'string' && /^[0-9a-f-]{16,64}$/i.test(j.requestId) ? j.requestId : null;
  if (rid) { const prev = await db.idemGet(`${a.keyId}:${rid}`); if (prev) return json(prev.status, prev.body); }
  const out = async (status, body, extra) => { if (rid) await db.idemPut(`${a.keyId}:${rid}`, status, body); return json(status, body, extra); };
  const route = seg.join('/');
  const M = request.method;

  if (M === 'POST' && route === 'join/validate') {
    const uid = Number(j.userId);
    if (!Number.isSafeInteger(uid) || uid <= 0) return out(400, { ok: false, reason: 'bad_request' });
    const fk = `jf:${await sha256hex(String(uid))}`;
    const blocked = await db.rateHit(fk, 600, 5, true);
    if (blocked) return out(429, { ok: false, reason: 'rate_limited', retryAfterSec: blocked }, { 'retry-after': String(blocked) });
    const code = String(j.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const s = code.length === 6 ? await db.sessionByCode(code) : null;
    const spec = s?.spec;
    if (!s || s.state !== 'open' || s.locked) { await db.rateHit(fk, 600, 5); return out(404, NA); }
    const n = await db.bump(s.id, 'alias_n');
    if (n > (spec.capacity || 30)) return out(404, NA);
    const alias = aliasFor(n);
    const ticket = randomCode(32);
    await db.putTicket({ ticket, session_id: s.id, user_id: uid, alias, exp: new Date(now() + TICKET_TTL_MS).toISOString() });
    await db.addRoster(s.id, [{ alias, event: 'validated' }]);
    return out(200, { ok: true, sessionId: s.id, alias, requireApproval: false, sessionSpec: { lessonId: s.lesson_id, ...spec }, route: { reservedServerId: null, teleportPlaceId: null }, ticket });
  }

  if (M === 'POST' && route === 'ticket/redeem') {
    const uid = Number(j.userId);
    if (typeof j.ticket !== 'string' || !Number.isSafeInteger(uid)) return out(404, NA);
    const t = await db.takeTicket(j.ticket, uid);
    if (!t) return out(404, NA);
    const s = await db.session(t.session_id);
    if (!s || s.state !== 'open') return out(404, NA);
    await db.addRoster(s.id, [{ alias: t.alias, event: 'join' }]);
    return out(200, { ok: true, role: 'student', alias: t.alias, sessionSpec: { lessonId: s.lesson_id, ...s.spec } });
  }

  if (M === 'POST' && route === 'route/claim') return out(200, { reservedServerId: null });
  if (route === 'link/redeem') return out(404, NA); // teacher is web-only in v1

  if (seg[0] === 'sessions' && seg[1]) {
    const s = await db.session(String(seg[1]));
    if (!s) return out(404, NA);
    const sub = seg[2];
    if (s.state === 'ended' && sub !== 'end' && sub !== 'commands') return out(410, { ok: false, reason: 'session_ended' });
    const serverNow = Math.floor(now() / 1000);
    if (M === 'GET' && sub === 'spec') return out(200, { lessonId: s.lesson_id, ...s.spec, requireApproval: false, serverNow });
    if (M === 'GET' && sub === 'commands') {
      const cmds = await db.commandsAfter(s.id, Number(url.searchParams.get('after')) || 0);
      return out(200, { commands: cmds, serverNow, state: s.state });
    }
    if (M === 'POST' && sub === 'ack') return out(200, { ok: true });
    if (M === 'POST' && sub === 'heartbeat') {
      await db.updateSession(s.id, { last_heartbeat: sanitiseHeartbeat(j), last_heartbeat_at: new Date(now()).toISOString() });
      return out(200, { ok: true, serverNow });
    }
    if (M === 'POST' && sub === 'roster') {
      const ev = (Array.isArray(j.events) ? j.events : []).slice(0, 50)
        .filter((e) => e && ['join', 'leave', 'removed'].includes(e.event || e.t) && typeof e.alias === 'string')
        .map((e) => ({ alias: e.alias.slice(0, 40), event: e.event || e.t }));
      await db.addRoster(s.id, ev);
      return out(200, { ok: true });
    }
    if (M === 'POST' && sub === 'end') { await db.updateSession(s.id, { state: 'ended', ended_at: new Date(now()).toISOString() }); return out(200, { ok: true }); }
  }
  return out(404, { ok: false, reason: 'bad_request' });
}

/** Keep only the aggregate fields the contract allows; drop everything else (no free text, no ids). */
export function sanitiseHeartbeat(j) {
  const num = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Math.min(1e6, Number(v))) : 0);
  const a = j.activity && typeof j.activity === 'object' ? j.activity : null;
  const choices = {};
  if (j.choices && typeof j.choices === 'object') for (const [k, v] of Object.entries(j.choices).slice(0, 40)) if (/^[\w:.-]{1,40}$/.test(k)) choices[k] = num(v);
  return {
    playersPresent: num(j.playersPresent), clockRemainingSec: num(j.clockRemainingSec),
    activity: a ? { id: String(a.id || '').slice(0, 40), state: a.state === 'finished' ? 'finished' : 'running', started: num(a.started), finished: num(a.finished), correctFirstTry: num(a.correctFirstTry), attempts: num(a.attempts), hintsHist: (Array.isArray(a.hintsHist) ? a.hintsHist : []).slice(0, 8).map(num), medianSec: num(a.medianSec) } : null,
    choices,
  };
}
