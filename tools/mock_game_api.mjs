// Local MOCK of the /game/v1 classroom API, for testing a Roblox client. NOT the real backend.
// Run:  node tools/mock_game_api.mjs        (port 8787; env PORT, MW_KEY_1, MW_KEY_2)
// Verifies the key (X-MW-Key bearer, or HMAC signature), 60 s timestamp window and nonce replay, as in docs/api/classroom-v1.md.
// Mock helpers (no signature, local only):
//   POST /mock/sessions            {requireApproval?}  -> {sessionId, joinCode}
//   POST /mock/sessions/:id/commands {type,args}       -> {seq}
//   GET  /mock/sessions/:id        -> full state (roster, heartbeats, acks)
import http from 'node:http';
import crypto from 'node:crypto';

export const KEYS = { 1: process.env.MW_KEY_1 || 'mock-key-1-not-a-secret', 2: process.env.MW_KEY_2 || 'mock-key-2-not-a-secret' };
const ALPHA = '23456789BCDFGHJKMNPQRSTVWXYZ';
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const rnd = (n) => Array.from(crypto.randomBytes(n), (x) => ALPHA[x % 28]).join('');

export function createMock({ now = () => Math.floor(Date.now() / 1000), keys = KEYS } = {}) {
  const sessions = new Map(), codes = new Map(), tickets = new Map(), nonces = new Map(), fails = new Map(), idem = new Map();
  const reply = (res, status, body, extra = {}) => { res.writeHead(status, { 'content-type': 'application/json', ...extra }); res.end(JSON.stringify(body)); };
  const read = (req) => new Promise((ok) => { const c = []; req.on('data', (d) => c.push(d)); req.on('end', () => ok(Buffer.concat(c))); });

  function newSession(opts = {}) {
    const id = 'ses_' + rnd(6).toLowerCase(), joinCode = rnd(6);
    const s = { id, state: 'open', joinCode, requireApproval: !!opts.requireApproval, commands: [], acks: [], heartbeats: [], roster: [], routeId: null, teacherUserId: opts.teacherUserId ?? null, spec: { lessonId: '01', workIds: [], durationMin: 15, capacity: 30, activities: [], accessibility: { reducedMotion: false, largeText: false, noAudio: false } } };
    sessions.set(id, s); codes.set(joinCode, id); return s;
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x'); const body = await read(req); const p = url.pathname;
    try {
      if (p.startsWith('/mock/')) {
        const seg = p.split('/').filter(Boolean);
        if (req.method === 'POST' && seg[1] === 'sessions' && seg.length === 2) { const s = newSession(JSON.parse(body.toString() || '{}')); return reply(res, 200, { sessionId: s.id, joinCode: s.joinCode }); }
        const s = sessions.get(seg[2]); if (!s) return reply(res, 404, { ok: false });
        if (req.method === 'POST' && seg[3] === 'commands') { const c = JSON.parse(body.toString()); const cmd = { seq: s.commands.length + 1, type: c.type, args: c.args || {}, issuedAt: now() }; s.commands.push(cmd); if (c.type === 'end') s.state = 'ended'; return reply(res, 200, { seq: cmd.seq }); }
        if (req.method === 'GET' && seg.length === 3) return reply(res, 200, s);
        return reply(res, 404, { ok: false });
      }
      if (!p.startsWith('/game/v1/')) return reply(res, 404, { ok: false, reason: 'not_found' });
      // ---- signature ----
      const h = req.headers, ts = Number(h['x-mw-timestamp']), nonce = h['x-mw-nonce'];
      if (!nonce) return reply(res, 401, { ok: false, reason: 'bad_signature' });
      if (!Number.isFinite(ts) || Math.abs(now() - ts) > 60) return reply(res, 401, { ok: false, reason: 'stale_timestamp' });
      const eq = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
      let authed = false;
      if (h['x-mw-key']) { // Roblox Secrets variant: bearer key in a header, over TLS, no signature
        authed = Object.values(keys).some((k) => eq(String(h['x-mw-key']), k));
      } else if (keys[h['x-mw-key-id']] && h['x-mw-signature']) {
        const want = crypto.createHmac('sha256', keys[h['x-mw-key-id']]).update([req.method, p, h['x-mw-timestamp'], nonce, sha(body)].join('\n')).digest('hex');
        authed = eq(String(h['x-mw-signature']), want);
      }
      if (!authed) return reply(res, 401, { ok: false, reason: 'bad_signature' });
      for (const [n, t] of nonces) if (now() - t > 600) nonces.delete(n);
      if (nonces.has(nonce)) return reply(res, 401, { ok: false, reason: 'replayed_nonce' });
      nonces.set(nonce, now());
      const j = body.length ? JSON.parse(body.toString()) : {};
      if (j.requestId && idem.has(j.requestId)) return reply(res, ...idem.get(j.requestId));
      const out = (status, b, extra) => { if (j.requestId) idem.set(j.requestId, [status, b, extra]); return reply(res, status, b, extra); };
      const seg = p.split('/').filter(Boolean).slice(2);
      const NA = { ok: false, reason: 'not_available' };

      if (req.method === 'POST' && seg.join('/') === 'join/validate') {
        const fk = 'u' + j.userId, f = fails.get(fk) || { n: 0, until: 0 };
        if (f.until > now()) return out(429, { ok: false, reason: 'rate_limited', retryAfterSec: f.until - now() }, { 'retry-after': String(f.until - now()) });
        const code = String(j.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        const s = sessions.get(codes.get(code));
        if (!s || s.state !== 'open') { f.n++; if (f.n >= 5) { f.until = now() + 600; f.n = 0; } fails.set(fk, f); return out(404, NA); }
        const alias = ['Blue Heron', 'Red Fox', 'Green Newt', 'Gold Finch'][s.roster.length % 4] + ' ' + (s.roster.length + 1);
        const ticket = s.requireApproval ? null : rnd(32); if (ticket) tickets.set(ticket, { sid: s.id, userId: j.userId, alias, used: false, exp: now() + 60 });
        s.roster.push({ t: 'validated', alias });
        return out(200, { ok: true, sessionId: s.id, alias, requireApproval: s.requireApproval, sessionSpec: s.spec, route: { reservedServerId: null, teleportPlaceId: null }, ticket });
      }
      if (req.method === 'POST' && seg.join('/') === 'ticket/redeem') {
        const t = tickets.get(j.ticket);
        if (!t || t.used || t.exp < now() || t.userId !== j.userId) return out(404, NA);
        t.used = true; const s = sessions.get(t.sid);
        return out(200, { ok: true, role: s.teacherUserId && s.teacherUserId === j.userId ? 'teacher' : 'student', alias: t.alias, sessionSpec: s.spec });
      }
      if (req.method === 'POST' && seg.join('/') === 'route/claim') { const s = sessions.get(j.sessionId); if (!s) return out(404, NA); s.routeId ||= j.reservedServerId; return out(200, { reservedServerId: s.routeId }); }
      if (req.method === 'POST' && seg.join('/') === 'link/redeem') return out(200, NA); // linking not mocked
      if (seg[0] === 'sessions') {
        const s = sessions.get(seg[1]); if (!s) return out(404, NA);
        if (s.state === 'ended' && seg[2] !== 'end' && seg[2] !== 'commands') return out(410, { ok: false, reason: 'session_ended' });
        if (req.method === 'GET' && seg[2] === 'spec') return out(200, { ...s.spec, requireApproval: s.requireApproval, teacherUserId: s.teacherUserId, serverNow: now() });
        if (req.method === 'GET' && seg[2] === 'commands') { const after = Number(url.searchParams.get('after') || 0); return out(200, { commands: s.commands.filter((c) => c.seq > after), serverNow: now() }); }
        if (req.method === 'POST' && seg[2] === 'ack') { s.acks.push(j); return out(200, { ok: true }); }
        if (req.method === 'POST' && seg[2] === 'heartbeat') { s.heartbeats.push({ ...j, at: now() }); if (s.heartbeats.length > 100) s.heartbeats.shift(); return out(200, { ok: true, serverNow: now() }); }
        if (req.method === 'POST' && seg[2] === 'roster') { s.roster.push(...(j.events || [])); return out(200, { ok: true }); }
        if (req.method === 'POST' && seg[2] === 'end') { s.state = 'ended'; return out(200, { ok: true }); }
      }
      return out(404, { ok: false, reason: 'bad_request' });
    } catch { return reply(res, 400, { ok: false, reason: 'bad_request' }); }
  });
  return { server, newSession, sessions };
}

if (process.argv[1] && process.argv[1].endsWith('mock_game_api.mjs')) {
  const port = Number(process.env.PORT || 8787);
  createMock().server.listen(port, '127.0.0.1', () => console.log(`MOCK classroom API on http://127.0.0.1:${port}/game/v1 (key ids 1 and 2; keys from MW_KEY_1/MW_KEY_2). Not the real backend.`));
}
