// HTTP layer: static public site + the teacher portal + the student join flow.
// Authorisation is decided here, on the server, for every request; nothing is
// hidden client-side and no teacher material lives under public/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPortal, PortalError } from './portal.js';
import { createLimiter, normaliseCode } from './security.js';
import * as views from './views.js';
import { RESOURCES, getResource } from './content/resources.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_DIR = path.join(ROOT, 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.mp4': 'video/mp4',
};

const TEACHER_COOKIE = 'sg_teacher';
const STUDENT_COOKIE = 'sg_student';
const MAX_BODY = 16 * 1024;

export function createApp({ store, now = Date.now, secureCookies = false, trustProxy = false } = {}) {
  const portal = createPortal({ store, now });
  const loginLimiter = createLimiter({ limit: 8, windowMs: 15 * 60 * 1000, now });
  // Counts failed code guesses only, so a whole class behind one school
  // address can still join.
  const joinLimiter = createLimiter({ limit: 20, windowMs: 10 * 60 * 1000, now });

  function clientIp(req) {
    if (trustProxy) {
      const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
      if (fwd) return fwd;
    }
    return req.socket.remoteAddress || 'unknown';
  }

  function cookies(req) {
    const out = {};
    for (const part of String(req.headers.cookie || '').split(';')) {
      const i = part.indexOf('=');
      if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
    }
    return out;
  }

  function setCookie(res, name, value, { maxAgeMs, pathScope = '/' }) {
    const attrs = [`${name}=${value}`, `Path=${pathScope}`, 'HttpOnly', 'SameSite=Lax'];
    if (secureCookies) attrs.push('Secure');
    attrs.push(`Max-Age=${Math.max(0, Math.floor(maxAgeMs / 1000))}`);
    const prev = res.getHeader('Set-Cookie') || [];
    res.setHeader('Set-Cookie', [...prev, attrs.join('; ')]);
  }

  function baseHeaders(res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' data:; media-src 'self'; style-src 'self'; script-src 'self'; " +
        "object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
    );
    if (secureCookies) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  function send(res, status, body, type = 'text/html; charset=utf-8', extra = {}) {
    res.statusCode = status;
    res.setHeader('Content-Type', type);
    for (const [k, v] of Object.entries(extra)) res.setHeader(k, v);
    res.end(body);
  }

  // Anything personal or privileged must never be cached by a shared machine.
  const page = (res, status, body) => send(res, status, body, undefined, { 'Cache-Control': 'no-store' });
  const json = (res, status, obj) =>
    send(res, status, JSON.stringify(obj), MIME['.json'], { 'Cache-Control': 'no-store' });

  function redirect(res, location) {
    res.statusCode = 303;
    res.setHeader('Location', location);
    res.setHeader('Cache-Control', 'no-store');
    res.end();
  }

  function readForm(req) {
    return new Promise((resolve, reject) => {
      const type = String(req.headers['content-type'] || '').split(';')[0].trim();
      if (type !== 'application/x-www-form-urlencoded') {
        reject(new PortalError('bad_type', 'Unsupported form encoding.', 415));
        return;
      }
      let size = 0;
      let over = false;
      const chunks = [];
      req.on('data', (chunk) => {
        size += chunk.length;
        if (over) {
          // Keep draining so the 413 can be delivered, but give up on abuse.
          if (size > 64 * MAX_BODY) req.destroy();
        } else if (size > MAX_BODY) {
          over = true;
          chunks.length = 0;
          reject(new PortalError('too_large', 'Request too large.', 413));
        } else chunks.push(chunk);
      });
      req.on('end', () => over || resolve(Object.fromEntries(new URLSearchParams(Buffer.concat(chunks).toString('utf8')))));
      req.on('error', reject);
    });
  }

  // Cross-site form posts are refused outright, in addition to the per-session
  // CSRF token on every teacher form.
  function sameOrigin(req) {
    const origin = req.headers.origin;
    if (!origin) return true; // non-browser client or same-origin navigation without the header
    try {
      return new URL(origin).host === req.headers.host;
    } catch {
      return false;
    }
  }

  function serveStatic(req, res, pathname) {
    let rel;
    try {
      rel = decodeURIComponent(pathname);
    } catch {
      return false;
    }
    if (rel.includes('\0')) return false;
    let file = path.normalize(path.join(PUBLIC_DIR, rel));
    if (file !== PUBLIC_DIR && !file.startsWith(PUBLIC_DIR + path.sep)) return false;
    let stat = fs.statSync(file, { throwIfNoEntry: false });
    if (stat && stat.isDirectory()) {
      if (!pathname.endsWith('/')) {
        redirect(res, `${pathname}/`);
        return true;
      }
      file = path.join(file, 'index.html');
      stat = fs.statSync(file, { throwIfNoEntry: false });
    }
    if (!stat || !stat.isFile()) return false;
    const ext = path.extname(file).toLowerCase();
    if (!MIME[ext]) return false;
    res.statusCode = 200;
    res.setHeader('Content-Type', MIME[ext]);
    res.setHeader('Content-Length', stat.size);
    res.setHeader('Cache-Control', ['.html', '.css', '.js'].includes(ext) ? 'no-cache' : 'public, max-age=3600');
    if (req.method === 'HEAD') res.end();
    else fs.createReadStream(file).pipe(res);
    return true;
  }

  // ---------- route handlers ----------

  async function handle(req, res) {
    baseHeaders(res);
    const url = new URL(req.url, 'http://local');
    const p = url.pathname;
    const method = req.method;
    const jar = cookies(req);

    if (method !== 'GET' && method !== 'HEAD' && method !== 'POST') {
      return send(res, 405, 'Method not allowed', MIME['.txt'], { Allow: 'GET, HEAD, POST' });
    }
    if (method === 'POST' && !sameOrigin(req)) return page(res, 403, views.errorPage(403, 'Cross-site request refused.'));

    // ----- teacher portal -----
    if (p === '/teachers' || p.startsWith('/teachers/')) {
      const auth = portal.teacherFromToken(jar[TEACHER_COOKIE]);
      const seg = p.split('/').filter(Boolean).slice(1); // after "teachers"

      // Public: landing, sign-in, invitation acceptance.
      if (seg.length === 0) {
        if (p === '/teachers') return redirect(res, '/teachers/');
        if (method === 'POST') return send(res, 405, 'Method not allowed', MIME['.txt']);
        return auth ? redirect(res, '/teachers/dashboard') : page(res, 200, views.teacherLanding({}));
      }
      if (seg[0] === 'sign-in' && seg.length === 1 && method === 'POST') {
        const form = await readForm(req);
        const email = String(form.email || '').trim().toLowerCase();
        const keys = [`ip:${clientIp(req)}`, `email:${email}`];
        if (keys.some((k) => loginLimiter.blocked(k))) {
          return page(res, 429, views.teacherLanding({ error: 'Too many attempts. Please wait a few minutes and try again.' }));
        }
        const result = portal.login(email, form.password);
        if (!result) {
          keys.forEach((k) => loginLimiter.hit(k));
          return page(res, 401, views.teacherLanding({ error: 'That email and password do not match a teacher account.', email }));
        }
        loginLimiter.reset(`email:${email}`);
        setCookie(res, TEACHER_COOKIE, result.token, { maxAgeMs: 12 * 60 * 60 * 1000 });
        return redirect(res, '/teachers/dashboard');
      }
      if (seg[0] === 'invite' && seg.length === 2) {
        const invite = portal.findInvite(seg[1]);
        if (!invite) return page(res, 403, views.errorPage(403, 'This invitation link is not valid or has expired. Ask MOTHERDISC for a new one.'));
        if (method === 'POST') {
          const form = await readForm(req);
          try {
            if (form.password !== form.password2) throw new PortalError('mismatch', 'The two passwords do not match.');
            portal.acceptInvite(seg[1], form);
          } catch (err) {
            if (!(err instanceof PortalError)) throw err;
            return page(res, err.status, views.invitePage({ email: invite.email, token: seg[1], error: err.message, name: form.name }));
          }
          return page(res, 200, views.teacherLanding({ notice: 'Your account is ready. Sign in below.', email: invite.email }));
        }
        return page(res, 200, views.invitePage({ email: invite.email, token: seg[1] }));
      }

      // Everything below is teacher-only. No session: no content.
      if (!auth) {
        if (method === 'POST') return page(res, 401, views.errorPage(401, 'Please sign in again.'));
        return redirect(res, '/teachers/');
      }
      const { teacher, session } = auth;
      const ctx = { teacher, csrf: session.csrf };
      let form = null;
      if (method === 'POST') {
        form = await readForm(req);
        if (!portal.checkCsrf(session, form.csrf)) return page(res, 403, views.errorPage(403, 'Your form expired. Go back, reload the page and try again.'));
      }

      if (seg[0] === 'sign-out' && form) {
        portal.logout(jar[TEACHER_COOKIE]);
        setCookie(res, TEACHER_COOKIE, '', { maxAgeMs: 0 });
        return redirect(res, '/teachers/');
      }
      if (seg[0] === 'dashboard' && seg.length === 1 && !form) {
        return page(res, 200, views.dashboard(ctx, { classrooms: portal.listClassrooms(teacher), activities: portal.activities, now: now() }));
      }
      if (seg[0] === 'help' && seg.length === 1 && !form) return page(res, 200, views.helpPage(ctx));
      if (seg[0] === 'resources' && seg.length === 1 && !form) {
        return page(res, 200, views.resourceIndex(ctx, { resources: RESOURCES, activities: portal.activities }));
      }
      if (seg[0] === 'resources' && seg.length === 2 && !form) {
        const resource = getResource(seg[1]);
        if (!resource) return page(res, 404, views.errorPage(404, 'No such resource.', ctx));
        return page(res, 200, views.resourcePage(ctx, resource));
      }
      if (seg[0] === 'classrooms' && seg.length === 1 && form) {
        try {
          const c = portal.createClassroom(teacher, form);
          return redirect(res, `/teachers/classrooms/${c.id}`);
        } catch (err) {
          if (!(err instanceof PortalError)) throw err;
          return page(res, err.status, views.resourceIndex(ctx, { resources: RESOURCES, activities: portal.activities, error: err.message }));
        }
      }
      if (seg[0] === 'classrooms' && seg.length === 2) {
        if (form) {
          portal.updateClassroom(teacher, seg[1], form.action, form.arg);
          return redirect(res, `/teachers/classrooms/${seg[1]}`);
        }
        const view = portal.classroomView(teacher, seg[1]);
        if (url.searchParams.get('format') === 'json') {
          return json(res, 200, {
            open: view.open,
            locked: view.classroom.locked,
            step: view.classroom.step,
            participants: view.participants.map((x) => ({ id: x.id, nickname: x.nickname, answered: Number.isInteger(x.responses[view.step.id]) })),
            tally: view.tally,
          });
        }
        return page(res, 200, views.classroomPage(ctx, { ...view, now: now() }));
      }
      return page(res, 404, views.errorPage(404, 'Page not found.', ctx));
    }

    // ----- student join flow -----
    if (p === '/join' || p === '/join/') {
      if (method === 'POST') {
        const form = await readForm(req);
        const ipKey = `ip:${clientIp(req)}`;
        if (joinLimiter.blocked(ipKey)) return page(res, 429, views.joinPage({ error: 'Too many tries. Wait a few minutes, then ask your teacher for the code.' }));
        try {
          const { token } = portal.joinClassroom(form.code);
          setCookie(res, STUDENT_COOKIE, token, { maxAgeMs: 3 * 60 * 60 * 1000 });
          return redirect(res, '/class');
        } catch (err) {
          if (!(err instanceof PortalError)) throw err;
          if (err.code === 'not_available') joinLimiter.hit(ipKey);
          return page(res, err.status, views.joinPage({ error: err.message, code: normaliseCode(form.code) }));
        }
      }
      return page(res, 200, views.joinPage({ code: normaliseCode(url.searchParams.get('code')) }));
    }
    if (p === '/class' || p === '/class/state' || p === '/class/answer' || p === '/class/leave') {
      const who = portal.participantFromToken(jar[STUDENT_COOKIE]);
      if (!who) {
        if (p === '/class/state') return json(res, 401, { ended: true });
        if (jar[STUDENT_COOKIE]) setCookie(res, STUDENT_COOKIE, '', { maxAgeMs: 0 });
        return method === 'POST' ? page(res, 401, views.joinPage({ error: 'This session has ended.' })) : redirect(res, '/join');
      }
      if (p === '/class/state' && method !== 'POST') {
        const v = portal.studentView(who);
        return json(res, 200, { step: v.stepNumber, stepId: v.stepId });
      }
      if (p === '/class/leave' && method === 'POST') {
        setCookie(res, STUDENT_COOKIE, '', { maxAgeMs: 0 });
        return redirect(res, '/join');
      }
      if (p === '/class/answer' && method === 'POST') {
        const form = await readForm(req);
        try {
          portal.respond(who, form.step, form.choice);
        } catch (err) {
          if (!(err instanceof PortalError)) throw err;
          return page(res, err.status, views.studentPage({ ...portal.studentView(who), error: err.message }));
        }
        return redirect(res, '/class');
      }
      if (p === '/class' && method !== 'POST') return page(res, 200, views.studentPage(portal.studentView(who)));
      return send(res, 405, 'Method not allowed', MIME['.txt']);
    }

    // ----- public static site -----
    if (method === 'POST') return send(res, 405, 'Method not allowed', MIME['.txt']);
    if (serveStatic(req, res, p)) return undefined;
    return send(res, 404, views.errorPage(404, 'That page does not exist.'));
  }

  const handler = (req, res) => {
    handle(req, res).catch((err) => {
      if (res.headersSent) {
        res.destroy();
        return;
      }
      if (err instanceof PortalError) {
        page(res, err.status, views.errorPage(err.status, err.message));
        return;
      }
      console.error(err);
      page(res, 500, views.errorPage(500, 'Something went wrong on our side.'));
    });
  };
  handler.portal = portal;
  return handler;
}
