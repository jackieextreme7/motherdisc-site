// Server-rendered pages for the teacher portal and the student join flow.
// All interpolated values pass through esc(); raw() marks trusted fragments.

const RAW = Symbol('raw');
export const raw = (s) => ({ [RAW]: String(s) });

export function esc(v) {
  if (v && v[RAW] !== undefined) return v[RAW];
  if (v === null || v === undefined || v === false) return '';
  if (Array.isArray(v)) return v.map(esc).join('');
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function html(strings, ...values) {
  let out = strings[0];
  values.forEach((v, i) => {
    out += esc(v) + strings[i + 1];
  });
  return raw(out);
}

const csrfField = (ctx) => html`<input type="hidden" name="csrf" value="${ctx.csrf}">`;

function layout({ title, body, ctx = null, student = false, script = null, bodyClass = '' }) {
  const nav = student
    ? html`<span class="frame-note">MASTERWORKS classroom</span>`
    : html`<nav class="frame-nav" aria-label="Games">
        <a href="/calamamba/">CALAMAMBA</a><a href="/masterworks/">MASTERWORKS</a><a href="/city93/">CITY 93</a>
        <a href="/teachers/" aria-current="page">Teachers</a>
      </nav>`;
  const sub = ctx
    ? html`<div class="portal-bar"><div class="wrap portal-bar-in">
        <nav aria-label="Teacher portal"><a href="/teachers/dashboard">Classroom sessions</a><a href="/teachers/resources">Lessons and resources</a></nav>
        <form method="post" action="/teachers/sign-out" class="inline">${csrfField(ctx)}
          <span class="who">${ctx.teacher.name}</span><button class="linkish" type="submit">Sign out</button></form>
      </div></div>`
    : '';
  return html`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${title} | MASTERWORKS classroom | MOTHERDISC</title>
<link rel="stylesheet" href="/assets/site.css">
<link rel="stylesheet" href="/assets/masterworks.css">
<link rel="stylesheet" href="/assets/portal.css">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<meta name="theme-color" content="#191b24">
</head>
<body class="g-masterworks portal ${bodyClass}">
<a class="skip" href="#main">Skip to content</a>
<header class="frame"><div class="wrap frame-in">
  <a class="frame-brand" href="/" aria-label="MOTHERDISC Interactive, home"><img src="/assets/brand/symbol-color-dark.svg" alt="" width="34" height="34"><img class="wm" src="/assets/brand/wordmark-white.svg" alt="" width="100" height="15"></a>
  ${nav}
</div></header>
${sub}
<main id="main" class="wrap portal-main">${body}</main>
<footer class="frame-foot"><div class="wrap">
  <p>MOTHERDISC Interactive is an independent studio and is not affiliated with Roblox Corporation. The classroom tools never ask children for a name, an email address or a Roblox username.</p>
</div></footer>
${script ? html`<script src="${script}" defer></script>` : ''}
</body>
</html>`[RAW];
}

const alert = (msg, kind = 'error') => (msg ? html`<p class="alert alert-${kind}" role="alert">${msg}</p>` : '');

export function errorPage(status, message, ctx = null) {
  return layout({
    title: `Error ${status}`,
    ctx,
    body: html`<section class="narrow"><p class="eyebrow">Error ${status}</p><h1>${message}</h1>
      <p><a href="/">Back to MOTHERDISC</a></p></section>`,
  });
}

// ---------- public portal pages ----------

export function teacherLanding({ error, notice, email } = {}) {
  return layout({
    title: 'Teacher portal',
    body: html`
    <section class="split">
      <div>
        <p class="eyebrow">MASTERWORKS for classrooms</p>
        <h1>Teacher portal</h1>
        <p class="lede">Lesson plans, teaching notes and live classroom sessions for teachers using MASTERWORKS to teach looking at art.</p>
        <ul class="ticks">
          <li>Start a session and share a six-character code with the room.</li>
          <li>Students join with the code alone. They are given a colour-and-tool nickname, such as “Cobalt Easel”, and are never asked who they are.</li>
          <li>Step the class through an activity and see answers arrive as anonymous tallies.</li>
        </ul>
        <p class="status-line"><strong>Status:</strong> this portal runs as a local preview only. It is not yet hosted, and it is not yet connected to the Roblox game. Accounts are by invitation from MOTHERDISC.</p>
        <p><a href="/masterworks/educators/">Read the public overview for educators</a> · <a href="/join">Students: join with a code</a></p>
      </div>
      <form method="post" action="/teachers/sign-in" class="panel form">
        <h2>Sign in</h2>
        ${alert(error)}${alert(notice, 'ok')}
        <label for="email">Email</label>
        <input id="email" name="email" type="email" autocomplete="username" required value="${email || ''}">
        <label for="password">Password</label>
        <input id="password" name="password" type="password" autocomplete="current-password" required>
        <button class="btn" type="submit">Sign in</button>
        <p class="small">No account? Teacher accounts are created from a personal invitation link. There is no shared password.</p>
      </form>
    </section>`,
  });
}

export function invitePage({ email, token, error, name }) {
  return layout({
    title: 'Accept invitation',
    body: html`<section class="narrow">
      <p class="eyebrow">Invitation</p><h1>Set up your teacher account</h1>
      <p>This invitation is for <strong>${email}</strong> and can be used once.</p>
      <form method="post" action="/teachers/invite/${token}" class="panel form">
        ${alert(error)}
        <label for="name">Name shown in the portal</label>
        <input id="name" name="name" maxlength="60" required autocomplete="name" value="${name || ''}">
        <label for="password">Password (12 characters or more)</label>
        <input id="password" name="password" type="password" minlength="12" required autocomplete="new-password">
        <label for="password2">Password again</label>
        <input id="password2" name="password2" type="password" minlength="12" required autocomplete="new-password">
        <button class="btn" type="submit">Create account</button>
      </form></section>`,
  });
}

// ---------- teacher-only pages ----------

const mins = (ms) => Math.max(0, Math.round(ms / 60000));

export function dashboard(ctx, { classrooms, activities, now, error }) {
  const open = classrooms.filter((c) => c.open);
  const past = classrooms.filter((c) => !c.open);
  const row = (c) => html`<li class="session-row">
      <a href="/teachers/classrooms/${c.id}"><strong>${c.label}</strong></a>
      <span>${activities.find((a) => a.id === c.activityId)?.title}</span>
      ${c.open
        ? html`<span class="code-chip">${c.code}</span><span>${c.participantCount} joined · ${mins(c.expiresAt - now)} min left</span>`
        : html`<span class="muted">Ended · ${c.participantCount} took part</span>`}
    </li>`;
  return layout({
    title: 'Classroom sessions',
    ctx,
    body: html`
    <p class="eyebrow">Teacher portal</p>
    <h1>Classroom sessions</h1>
    <section class="split">
      <div>
        <h2>Open now</h2>
        ${open.length ? html`<ul class="session-list">${open.map(row)}</ul>` : html`<p class="muted">No open sessions. Start one when your class is ready.</p>`}
        ${past.length ? html`<h2>Recently ended</h2><ul class="session-list">${past.map(row)}</ul>
          <p class="small">Ended sessions and every answer in them are deleted automatically one day after they end.</p>` : ''}
      </div>
      <form method="post" action="/teachers/classrooms" class="panel form">
        <h2>Start a session</h2>
        ${alert(error)}
        ${csrfField(ctx)}
        <label for="label">Label (for you only)</label>
        <input id="label" name="label" maxlength="40" required placeholder="Year 5, Tuesday">
        <p class="small">Please do not put pupils’ names in the label.</p>
        <label for="activityId">Activity</label>
        <select id="activityId" name="activityId" required>
          ${activities.map((a) => html`<option value="${a.id}">${a.title} (${a.duration})</option>`)}
        </select>
        <button class="btn" type="submit">Create join code</button>
        <p class="small">The code works for three hours or until you end the session.</p>
      </form>
    </section>`,
  });
}

export function classroomPage(ctx, { classroom: c, open, activity, step, participants, tally, now }) {
  const action = (name, label, arg = '', cls = 'btn btn-quiet') => html`<form method="post" action="/teachers/classrooms/${c.id}" class="inline">
      ${csrfField(ctx)}<input type="hidden" name="action" value="${name}"><input type="hidden" name="arg" value="${arg}">
      <button class="${cls}" type="submit">${label}</button></form>`;
  const answered = participants.filter((p) => Number.isInteger(p.responses[step.id])).length;
  return layout({
    title: c.label,
    ctx,
    script: open ? '/assets/js/teacher-live.js' : null,
    body: html`
    <p class="eyebrow"><a href="/teachers/dashboard">Classroom sessions</a> / ${activity.title}</p>
    <h1>${c.label}</h1>
    ${open
      ? html`<section class="code-hero" aria-label="Join code">
          <div><p class="small">Students go to <strong>/join</strong> on this site and type</p>
            <p class="code-big" aria-label="Join code ${c.code.split('').join(' ')}">${c.code}</p></div>
          <div class="code-meta">
            <p><span id="count">${participants.length}</span> joined · ${mins(c.expiresAt - now)} min left${c.locked ? ' · closed to new joiners' : ''}</p>
            <p>${c.locked ? action('unlock', 'Reopen joining') : action('lock', 'Close joining')} ${action('end', 'End session', '', 'btn btn-danger')}</p>
          </div>
        </section>`
      : html`<p class="alert alert-ok">This session has ended. Its join code no longer works and students have been signed out of it.</p>`}

    <section class="split wide-left" id="live" data-classroom="${c.id}" data-step="${c.step}">
      <div>
        <h2>Step ${c.step + 1} of ${activity.steps.length}: ${step.title}</h2>
        <div class="panel teach">
          <h3>Say and do</h3>
          ${step.teacherScript.map((line) => html`<p>${line}</p>`)}
          <h3>On student screens now</h3>
          <p class="quote">${step.studentPrompt}</p>
          ${tally
            ? html`<h3>Answers <span class="muted">(<span id="answered">${answered}</span> of <span id="total">${participants.length}</span>)</span></h3>
              <ol class="tally">${step.choices.map((choice, i) => html`<li><span>${choice}</span>
                <span class="bar"><span class="bar-fill" data-tally="${i}" data-n="${tally[i]}"></span></span>
                <strong data-tally-n="${i}">${tally[i]}</strong></li>`)}</ol>
              <p class="small">${step.discuss || ''}</p>`
            : html`<p class="small">This step is a discussion or in-game task; there is nothing for students to submit.</p>`}
        </div>
        ${open
          ? html`<p class="step-nav">
              ${c.step > 0 ? action('step', '← Previous step', c.step - 1) : ''}
              ${c.step < activity.steps.length - 1 ? action('step', 'Next step →', c.step + 1, 'btn') : action('end', 'Finish and end session', '', 'btn')}
            </p>`
          : ''}
      </div>
      <aside>
        <h2>In the room</h2>
        ${participants.length
          ? html`<ul class="roster" id="roster">${participants.map((p) => html`<li data-pid="${p.id}">
              <span class="dot ${Number.isInteger(p.responses[step.id]) ? 'on' : ''}" aria-hidden="true"></span>
              <span>${p.nickname}</span>
              ${open ? action('remove', 'Remove', p.id, 'linkish') : ''}</li>`)}</ul>`
          : html`<p class="muted" id="roster-empty">Nobody has joined yet.</p>`}
        <p class="small">Nicknames are assigned at random. The portal does not know which pupil is which, and neither does MOTHERDISC.</p>
      </aside>
    </section>`,
  });
}

export function resourceIndex(ctx, { resources, activities }) {
  return layout({
    title: 'Lessons and resources',
    ctx,
    body: html`
    <p class="eyebrow">Teacher portal</p>
    <h1>Lessons and resources</h1>
    <h2>Guides</h2>
    <ul class="resource-list">${resources.filter((r) => r.kind === 'guide').map((r) => html`<li><a href="/teachers/resources/${r.id}"><strong>${r.title}</strong></a><span>${r.summary}</span></li>`)}</ul>
    <h2>Lesson plans</h2>
    <ul class="resource-list">${resources.filter((r) => r.kind === 'lesson').map((r) => html`<li><a href="/teachers/resources/${r.id}"><strong>${r.title}</strong></a><span>${r.meta}</span><span>${r.summary}</span></li>`)}</ul>
    <h2>Live activities</h2>
    <p>These run as a classroom session with a join code. Start one from <a href="/teachers/dashboard">Classroom sessions</a>.</p>
    <ul class="resource-list">${activities.map((a) => html`<li><strong>${a.title}</strong><span>${a.duration} · ${a.ages}</span><span>${a.summary}</span></li>`)}</ul>`,
  });
}

export function resourcePage(ctx, resource) {
  return layout({
    title: resource.title,
    ctx,
    bodyClass: 'printable',
    body: html`
    <p class="eyebrow"><a href="/teachers/resources">Lessons and resources</a></p>
    <article class="resource">
      <h1>${resource.title}</h1>
      ${resource.meta ? html`<p class="lede">${resource.meta}</p>` : ''}
      ${raw(resource.body)}
    </article>`,
  });
}

// ---------- student pages ----------

export function joinPage({ error, code } = {}) {
  return layout({
    title: 'Join your class',
    student: true,
    body: html`<section class="narrow center">
      <h1>Join your class</h1>
      <p class="lede">Type the code your teacher is showing.</p>
      <form method="post" action="/join" class="panel form join-form">
        ${alert(error)}
        <label for="code">Class code</label>
        <input id="code" name="code" class="code-input" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8" required value="${code || ''}">
        <button class="btn" type="submit">Join</button>
      </form>
      <p class="small">You do not need to type your name. We will give you a nickname for this lesson.</p>
    </section>`,
  });
}

export function studentPage(v) {
  return layout({
    title: v.activityTitle,
    student: true,
    script: '/assets/js/student-live.js',
    body: html`<section class="narrow" id="student" data-step="${v.stepId}">
      <p class="eyebrow">${v.activityTitle} · step ${v.stepNumber} of ${v.stepCount}</p>
      <p class="nick">You are <strong>${v.nickname}</strong></p>
      <h1>${v.title}</h1>
      <p class="lede">${v.prompt}</p>
      ${alert(v.error)}
      ${v.choices
        ? html`<form method="post" action="/class/answer" class="choices">
            <input type="hidden" name="step" value="${v.stepId}">
            ${v.choices.map((choice, i) => html`<button type="submit" name="choice" value="${i}" class="choice ${v.answer === i ? 'picked' : ''}" aria-pressed="${v.answer === i ? 'true' : 'false'}">${choice}</button>`)}
          </form>
          <p class="small">${v.answer === null ? 'Pick one. You can change your mind.' : 'Answer sent. You can change it until your teacher moves on.'}</p>`
        : html`<p class="small">Nothing to send for this step. Listen to your teacher.</p>`}
      <form method="post" action="/class/leave" class="leave"><button class="linkish" type="submit">Leave this lesson</button></form>
    </section>`,
  });
}
