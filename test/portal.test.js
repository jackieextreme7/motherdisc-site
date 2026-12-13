// End-to-end tests of the portal's authorisation, run against a real HTTP
// server on a random local port. Run: npm test
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createStore } from '../server/store.js';
import { createApp } from '../server/app.js';

let server;
let base;
let app;
let clock = Date.now();
const PASSWORD = 'correct horse battery';

before(async () => {
  app = createApp({ store: createStore(), now: () => clock });
  server = http.createServer(app);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

// A minimal browser: keeps cookies, never follows redirects.
function client() {
  const jar = new Map();
  async function request(path, { method = 'GET', form, headers = {} } = {}) {
    const res = await fetch(base + path, {
      method,
      redirect: 'manual',
      headers: {
        ...(jar.size ? { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join('; ') } : {}),
        ...(form ? { 'content-type': 'application/x-www-form-urlencoded' } : {}),
        ...headers,
      },
      body: form ? new URLSearchParams(form).toString() : undefined,
    });
    for (const c of res.headers.getSetCookie()) {
      const [pair] = c.split(';');
      const i = pair.indexOf('=');
      const value = pair.slice(i + 1);
      if (value) jar.set(pair.slice(0, i), value);
      else jar.delete(pair.slice(0, i));
    }
    return { status: res.status, location: res.headers.get('location'), text: await res.text(), headers: res.headers };
  }
  return { request, jar, get: (p) => request(p), post: (p, form, headers) => request(p, { method: 'POST', form, headers }) };
}

const csrfOf = (html) => /name="csrf" value="([^"]+)"/.exec(html)[1];

let teacherN = 0;
async function newTeacher() {
  teacherN += 1;
  const email = `teacher${teacherN}@school.example`;
  const { token } = app.portal.createInvite(email);
  const c = client();
  const accept = await c.post(`/teachers/invite/${token}`, { name: `Teacher ${teacherN}`, password: PASSWORD, password2: PASSWORD });
  assert.equal(accept.status, 200);
  const login = await c.post('/teachers/sign-in', { email, password: PASSWORD });
  assert.equal(login.status, 303);
  assert.equal(login.location, '/teachers/dashboard');
  const dash = await c.get('/teachers/dashboard');
  assert.equal(dash.status, 200);
  return { c, email, token, csrf: csrfOf(dash.text) };
}

async function newClassroom(t, activityId = 'colour-and-emotion') {
  const res = await t.c.post('/teachers/classrooms', { csrf: t.csrf, label: 'Year 5', activityId });
  assert.equal(res.status, 303);
  const id = res.location.split('/').pop();
  const page = await t.c.get(res.location);
  const code = /class="code-big"[^>]*>([A-Z0-9]{6})</.exec(page.text)[1];
  return { id, code, path: res.location };
}

const TEACHER_ONLY = ['/teachers/dashboard', '/teachers/resources', '/teachers/resources/classroom-setup', '/teachers/resources/03-colour-and-emotion'];

test('public pages are served and carry security headers', async () => {
  const c = client();
  for (const p of ['/', '/calamamba/', '/masterworks/', '/masterworks/educators/', '/city93/', '/teachers/', '/join']) {
    const res = await c.get(p);
    assert.equal(res.status, 200, p);
  }
  const res = await c.get('/');
  assert.match(res.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-frame-options'), 'DENY');
});

test('teacher-only pages give nothing to an anonymous visitor', async () => {
  const c = client();
  for (const p of TEACHER_ONLY) {
    const res = await c.get(p);
    assert.equal(res.status, 303, p);
    assert.equal(res.location, '/teachers/');
    assert.equal(res.text, '');
  }
  const post = await c.post('/teachers/classrooms', { label: 'x', activityId: 'colour-and-emotion' });
  assert.equal(post.status, 401);
});

test('teacher material is not reachable as a static file', async () => {
  const c = client();
  for (const p of [
    '/server/content/lessons/03-colour-and-emotion.md',
    '/content/lessons/03-colour-and-emotion.md',
    '/..%2fserver%2fcontent%2factivities.js',
    '/assets/..%2f..%2fserver%2fcontent%2factivities.js',
    '/%2e%2e/%2e%2e/package.json',
    '/assets/%2e%2e/%2e%2e/data/portal.json',
  ]) {
    const res = await c.get(p);
    assert.equal(res.status, 404, p);
    assert.doesNotMatch(res.text, /teacherScript|Learning objectives|"private"/);
  }
});

test('a forged or stale teacher cookie is refused', async () => {
  const c = client();
  c.jar.set('sg_teacher', 'not-a-real-session-token');
  assert.equal((await c.get('/teachers/dashboard')).status, 303);
});

test('accounts exist only through a single-use invitation', async () => {
  const t = await newTeacher();
  const again = await client().get(`/teachers/invite/${t.token}`);
  assert.equal(again.status, 403);
  const reuse = await client().post(`/teachers/invite/${t.token}`, { name: 'Mallory', password: PASSWORD, password2: PASSWORD });
  assert.equal(reuse.status, 403);
  assert.equal((await client().get('/teachers/invite/made-up-token')).status, 403);
});

test('invitations expire and weak passwords are rejected', async () => {
  const { token } = app.portal.createInvite('late@school.example');
  const weak = await client().post(`/teachers/invite/${token}`, { name: 'Late', password: 'short', password2: 'short' });
  assert.equal(weak.status, 400);
  clock += 8 * 24 * 60 * 60 * 1000;
  assert.equal((await client().get(`/teachers/invite/${token}`)).status, 403);
});

test('wrong password fails, and repeated failures are rate limited', async () => {
  const t = await newTeacher();
  const c = client();
  for (let i = 0; i < 8; i += 1) {
    assert.equal((await c.post('/teachers/sign-in', { email: t.email, password: 'wrong wrong wrong' })).status, 401);
  }
  // Even the correct password is now refused for this window.
  assert.equal((await c.post('/teachers/sign-in', { email: t.email, password: PASSWORD })).status, 429);
  clock += 16 * 60 * 1000;
  assert.equal((await c.post('/teachers/sign-in', { email: t.email, password: PASSWORD })).status, 303);
});

test('session cookies are HttpOnly and SameSite, and sign-out kills the session server-side', async () => {
  const t = await newTeacher();
  const login = await client().post('/teachers/sign-in', { email: t.email, password: PASSWORD });
  const cookie = login.headers.getSetCookie().find((x) => x.startsWith('sg_teacher='));
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);

  const stolen = t.c.jar.get('sg_teacher');
  assert.equal((await t.c.post('/teachers/sign-out', { csrf: t.csrf })).status, 303);
  const replay = client();
  replay.jar.set('sg_teacher', stolen);
  assert.equal((await replay.get('/teachers/dashboard')).status, 303);
});

test('teacher forms need the CSRF token and refuse cross-site posts', async () => {
  const t = await newTeacher();
  const noToken = await t.c.post('/teachers/classrooms', { label: 'Year 5', activityId: 'colour-and-emotion' });
  assert.equal(noToken.status, 403);
  const wrong = await t.c.post('/teachers/classrooms', { csrf: 'guess', label: 'Year 5', activityId: 'colour-and-emotion' });
  assert.equal(wrong.status, 403);
  const crossSite = await t.c.post('/teachers/classrooms', { csrf: t.csrf, label: 'Year 5', activityId: 'colour-and-emotion' }, { origin: 'https://evil.example' });
  assert.equal(crossSite.status, 403);
});

test('a teacher sees resources, starts a session and gets a join code', async () => {
  const t = await newTeacher();
  const lesson = await t.c.get('/teachers/resources/03-colour-and-emotion');
  assert.equal(lesson.status, 200);
  assert.match(lesson.text, /Learning objectives/);
  assert.match(lesson.headers.get('cache-control'), /no-store/);
  const room = await newClassroom(t);
  assert.match(room.code, /^[23456789BCDFGHJKMNPQRSTVWXYZ]{6}$/);
});

test('one teacher cannot see or control another teacher’s session', async () => {
  const a = await newTeacher();
  const b = await newTeacher();
  const room = await newClassroom(a);
  assert.equal((await b.c.get(room.path)).status, 404);
  assert.equal((await b.c.post(room.path, { csrf: b.csrf, action: 'end', arg: '' })).status, 404);
  assert.match((await a.c.get(room.path)).text, new RegExp(room.code));
});

test('a student joins with the code alone and gains no teacher access', async () => {
  const t = await newTeacher();
  const room = await newClassroom(t);
  const s = client();
  const join = await s.post('/join', { code: room.code.toLowerCase() });
  assert.equal(join.status, 303);
  assert.equal(join.location, '/class');
  assert.ok(s.jar.has('sg_student'));
  assert.ok(!s.jar.has('sg_teacher'));

  const page = await s.get('/class');
  assert.equal(page.status, 200);
  assert.match(page.text, /You are <strong>[A-Z][a-z]+ [A-Z][a-z]+<\/strong>/);
  // The student page carries the student prompt, never the teacher's script.
  assert.match(page.text, /no right answers/);
  assert.doesNotMatch(page.text, /Tell the class|Nobody needs to say which nickname/);

  for (const p of [...TEACHER_ONLY, room.path, `${room.path}?format=json`]) {
    const res = await s.get(p);
    assert.equal(res.status, 303, p);
    assert.equal(res.text, '');
  }
  // Presenting the student token as a teacher cookie does not work either.
  const trick = client();
  trick.jar.set('sg_teacher', s.jar.get('sg_student'));
  assert.equal((await trick.get('/teachers/dashboard')).status, 303);
  assert.equal((await trick.post(room.path, { action: 'end', arg: '' })).status, 401);
});

test('answers are tallied for the teacher without identifying who chose what', async () => {
  const t = await newTeacher();
  const room = await newClassroom(t);
  const students = [client(), client(), client()];
  for (const s of students) await s.post('/join', { code: room.code });
  await t.c.post(room.path, { csrf: t.csrf, action: 'step', arg: '1' });

  assert.equal((await students[0].post('/class/answer', { step: 'starry-night', choice: '0' })).status, 303);
  assert.equal((await students[1].post('/class/answer', { step: 'starry-night', choice: '0' })).status, 303);
  assert.equal((await students[2].post('/class/answer', { step: 'starry-night', choice: '3' })).status, 303);
  assert.equal((await students[2].post('/class/answer', { step: 'starry-night', choice: '99' })).status, 400);
  assert.equal((await students[2].post('/class/answer', { step: 'warmup', choice: '0' })).status, 409);

  const live = JSON.parse((await t.c.get(`${room.path}?format=json`)).text);
  assert.deepEqual(live.tally, [2, 0, 0, 1, 0, 0]);
  assert.equal(live.participants.length, 3);
  assert.deepEqual(Object.keys(live.participants[0]).sort(), ['answered', 'id', 'nickname']);
});

test('wrong, locked and ended codes all fail the same way; removal and ending sign students out', async () => {
  const t = await newTeacher();
  const room = await newClassroom(t);
  const wrong = await client().post('/join', { code: 'ZZZZZZ' });
  assert.equal(wrong.status, 404);

  const s = client();
  await s.post('/join', { code: room.code });
  await t.c.post(room.path, { csrf: t.csrf, action: 'lock', arg: '' });
  const locked = await client().post('/join', { code: room.code });
  assert.equal(locked.status, 404);
  assert.equal(/class="alert[^>]*>([^<]+)</.exec(locked.text)[1], /class="alert[^>]*>([^<]+)</.exec(wrong.text)[1]);
  assert.equal((await s.get('/class')).status, 200); // already in: unaffected

  const live = JSON.parse((await t.c.get(`${room.path}?format=json`)).text);
  await t.c.post(room.path, { csrf: t.csrf, action: 'remove', arg: live.participants[0].id });
  assert.equal((await s.get('/class')).status, 303);

  await t.c.post(room.path, { csrf: t.csrf, action: 'unlock', arg: '' });
  const s2 = client();
  await s2.post('/join', { code: room.code });
  await t.c.post(room.path, { csrf: t.csrf, action: 'end', arg: '' });
  assert.equal((await s2.get('/class')).status, 303);
  assert.equal((await client().post('/join', { code: room.code })).status, 404);
});

test('codes expire, guessing is rate limited, and ended sessions are purged', async () => {
  const t = await newTeacher();
  const room = await newClassroom(t);
  const s = client();
  await s.post('/join', { code: room.code });
  clock += 3 * 60 * 60 * 1000 + 1000;
  assert.equal((await s.get('/class')).status, 303);
  assert.equal((await client().post('/join', { code: room.code })).status, 404);

  const guesser = client();
  let last;
  for (let i = 0; i < 25; i += 1) last = await guesser.post('/join', { code: 'BBBBBB' });
  assert.equal(last.status, 429);

  clock += 25 * 60 * 60 * 1000;
  assert.ok(app.portal.purge() >= 1);
  const login = await t.c.post('/teachers/sign-in', { email: t.email, password: PASSWORD });
  assert.equal(login.status, 303);
  assert.doesNotMatch((await t.c.get('/teachers/dashboard')).text, new RegExp(room.code));
});

test('a disabled teacher is signed out immediately', async () => {
  const t = await newTeacher();
  app.portal.setTeacherDisabled(t.email, true);
  assert.equal((await t.c.get('/teachers/dashboard')).status, 303);
  assert.equal((await client().post('/teachers/sign-in', { email: t.email, password: PASSWORD })).status, 401);
});

test('oversized and wrongly typed request bodies are refused', async () => {
  const big = await client().post('/join', { code: 'x'.repeat(40000) });
  assert.equal(big.status, 413);
  const res = await fetch(`${base}/join`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"code":"ABCDEF"}' });
  assert.equal(res.status, 415);
});
