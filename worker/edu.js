// /api/edu/v1: used by the teacher portal in the browser. Teachers sign in with Supabase Auth
// (invite-only: public sign-ups are switched off in the Supabase dashboard).
import { json, readJson, randomCode, randomId, sha256hex } from './lib.js';
import { LESSONS, DEFAULT_SPEC } from './catalogue.js';

const COOKIE_A = 'sg_teacher', COOKIE_R = 'sg_teacher_r';
const COMMANDS = new Set(['start', 'pause', 'resume', 'next', 'spotlight', 'lock', 'unlock', 'remove', 'rotateCode', 'end']);
const STALE_SEC = 20;

const cookies = (req) => Object.fromEntries((req.headers.get('cookie') || '').split(/;\s*/).filter(Boolean).map((c) => { const i = c.indexOf('='); return [c.slice(0, i), c.slice(i + 1)]; }));
const setCookie = (name, value, maxAge) => `${name}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;

export async function handleEdu(request, env, { db, fetchImpl = fetch, now = () => Date.now() }) {
  const url = new URL(request.url);
  const seg = url.pathname.split('/').filter(Boolean).slice(3); // after api/edu/v1
  const M = request.method;
  const err = (status, reason, extra) => json(status, { ok: false, reason }, extra);

  // Browser-only API: state-changing calls must be same-origin fetches (cookies are also SameSite=Strict).
  if (M !== 'GET') {
    const origin = request.headers.get('origin');
    if (origin && origin !== url.origin) return err(403, 'forbidden');
    if (request.headers.get('x-requested-with') !== 'fetch') return err(403, 'forbidden');
  }
  const authKey = env.SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_SECRET_KEY;
  const sb = (path, init = {}) => fetchImpl(`${env.SUPABASE_URL.replace(/\/$/, '')}/auth/v1/${path}`, { ...init, headers: { apikey: authKey, 'content-type': 'application/json', ...(init.headers || {}) } });

  if (M === 'POST' && seg[0] === 'login') {
    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    const wait = await db.rateHit(`login:${await sha256hex(ip)}`, 600, 10);
    if (wait) return err(429, 'rate_limited', { 'retry-after': String(wait) });
    let b; try { b = await readJson(request, 2048); } catch { return err(400, 'bad_request'); }
    if (typeof b.email !== 'string' || typeof b.password !== 'string') return err(400, 'bad_request');
    const r = await sb('token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: b.email.trim(), password: b.password }) });
    if (!r.ok) return err(401, 'bad_login');
    const t = await r.json();
    const res = json(200, { ok: true });
    res.headers.append('set-cookie', setCookie(COOKIE_A, t.access_token, 3600));
    res.headers.append('set-cookie', setCookie(COOKIE_R, t.refresh_token, 60 * 60 * 24 * 7));
    return res;
  }
  if (M === 'POST' && seg[0] === 'logout') {
    const res = json(200, { ok: true });
    res.headers.append('set-cookie', setCookie(COOKIE_A, '', 0)); res.headers.append('set-cookie', setCookie(COOKIE_R, '', 0));
    return res;
  }

  // everything below needs a signed-in teacher
  const ck = cookies(request);
  let teacher = null, fresh = null;
  async function who(token) { if (!token) return null; const r = await sb('user', { headers: { authorization: `Bearer ${token}` } }); if (!r.ok) return null; const u = await r.json(); return u?.id ? { id: u.id, email: u.email } : null; }
  teacher = await who(ck[COOKIE_A]);
  if (!teacher && ck[COOKIE_R]) {
    const r = await sb('token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: ck[COOKIE_R] }) });
    if (r.ok) { fresh = await r.json(); teacher = await who(fresh.access_token); }
  }
  if (!teacher) return err(401, 'signed_out');
  const done = (res) => {
    if (fresh) { res.headers.append('set-cookie', setCookie(COOKIE_A, fresh.access_token, 3600)); res.headers.append('set-cookie', setCookie(COOKIE_R, fresh.refresh_token, 60 * 60 * 24 * 7)); }
    return res;
  };
  const ok = (body) => done(json(200, body));

  if (M === 'GET' && seg[0] === 'me') return ok({ ok: true, email: teacher.email });
  if (M === 'GET' && seg[0] === 'catalogue') return ok({ ok: true, lessons: LESSONS });

  if (seg[0] === 'sessions' && seg.length === 1) {
    if (M === 'GET') return ok({ ok: true, sessions: await db.sessionsByTeacher(teacher.id) });
    if (M === 'POST') {
      let b; try { b = await readJson(request, 2048); } catch { return err(400, 'bad_request'); }
      const lesson = LESSONS.find((l) => l.lessonId === b.lessonId);
      if (!lesson) return err(400, 'bad_request');
      const wait = await db.rateHit(`mk:${teacher.id}`, 3600, 30);
      if (wait) return err(429, 'rate_limited', { 'retry-after': String(wait) });
      const title = (typeof b.name === 'string' && b.name.trim() ? b.name.trim() : lesson.title).slice(0, 60);
      let row;
      for (let i = 0; i < 5 && !row; i++) {
        const cand = { id: randomId('ses_'), join_code: randomCode(6), teacher_id: teacher.id, lesson_id: lesson.lessonId, title, spec: { ...DEFAULT_SPEC } };
        try { await db.createSession(cand); row = cand; } catch (e) { if (i === 4) throw e; }
      }
      return ok({ ok: true, id: row.id, code: row.join_code, title });
    }
  }

  if (seg[0] === 'sessions' && seg[1]) {
    const s = await db.session(seg[1]);
    if (!s || s.teacher_id !== teacher.id) return err(404, 'not_found');
    if (M === 'GET' && seg.length === 2) {
      const roster = await db.roster(s.id);
      const present = new Set();
      for (const e of roster) { if (e.event === 'join') present.add(e.alias); if (e.event === 'leave' || e.event === 'removed') present.delete(e.alias); }
      const hbAge = s.last_heartbeat_at ? Math.floor((now() - Date.parse(s.last_heartbeat_at)) / 1000) : null;
      return ok({ ok: true, id: s.id, title: s.title, code: s.join_code, state: s.state, locked: s.locked, lessonId: s.lesson_id,
        players: [...present], connected: hbAge !== null && hbAge <= STALE_SEC, heartbeatAgeSec: hbAge, progress: s.last_heartbeat });
    }
    if (M === 'POST' && seg[2] === 'command') {
      let b; try { b = await readJson(request, 2048); } catch { return err(400, 'bad_request'); }
      if (!COMMANDS.has(b.type)) return err(400, 'bad_request');
      if (s.state === 'ended') return err(410, 'session_ended');
      const args = {};
      if (b.type === 'remove') { if (typeof b.alias !== 'string') return err(400, 'bad_request'); args.alias = b.alias.slice(0, 40); }
      let code = s.join_code;
      if (b.type === 'lock') await db.updateSession(s.id, { locked: true });
      if (b.type === 'unlock') await db.updateSession(s.id, { locked: false });
      if (b.type === 'rotateCode') { code = randomCode(6); await db.updateSession(s.id, { join_code: code }); }
      if (b.type === 'end') await db.updateSession(s.id, { state: 'ended', ended_at: new Date(now()).toISOString() });
      const seq = await db.bump(s.id, 'cmd_seq');
      await db.addCommand(s.id, seq, b.type, args);
      return ok({ ok: true, seq, code });
    }
  }
  return err(404, 'not_found');
}
