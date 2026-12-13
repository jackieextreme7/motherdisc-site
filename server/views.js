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
    : html`<nav class="frame-nav" aria-label="Main">
        <a href="/#games">Games</a><a href="/masterworks/educators/" aria-current="page">Education</a><a href="/parents/">Parents</a><a href="/#about">About</a>
      </nav>`;
  const sub = ctx
    ? html`<div class="portal-bar"><div class="wrap portal-bar-in">
        <nav aria-label="Teacher portal"><a href="/teachers/dashboard">My classrooms</a><a href="/teachers/resources">Activities</a><a href="/teachers/help">Help</a></nav>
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
<meta name="theme-color" content="#e7e6de">
</head>
<body class="g-masterworks portal ${bodyClass}">
<a class="skip" href="#main">Skip to content</a>
<header class="frame"><div class="wrap frame-in">
  <a class="frame-brand" href="/" aria-label="MOTHERDISC Interactive, home"><img src="/assets/brand/horizontal-color.svg" alt="" width="2000" height="520"></a>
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
    title: 'Teacher sign-in',
    body: html`
    <section class="split">
      <div>
        <h1>Teach looking at art.</h1>
        <ol class="steps3">
          <li><b>1</b><span>Pick an activity</span></li>
          <li><b>2</b><span>Show the class code</span></li>
          <li><b>3</b><span>Pupils join. No names.</span></li>
        </ol>
        <p class="small">Preview. Teacher accounts are by invitation. <a href="/masterworks/educators/">About classroom use</a> · <a href="/join">Pupils: join a class</a></p>
      </div>
      <form method="post" action="/teachers/sign-in" class="panel form">
        <h2>Teacher sign-in</h2>
        ${alert(error)}${alert(notice, 'ok')}
        <label for="email">Email</label>
        <input id="email" name="email" type="email" autocomplete="username" required value="${email || ''}">
        <label for="password">Password</label>
        <input id="password" name="password" type="password" autocomplete="current-password" required>
        <button class="btn" type="submit">Sign in</button>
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
    title: 'My classrooms',
    ctx,
    body: html`
    <h1>Welcome, ${ctx.teacher.name}.</h1>
    ${alert(error)}
    <p class="primary-row"><a class="btn btn-big" href="/teachers/resources">Start a classroom</a></p>
    <ul class="tiles4">
      <li><a href="#classrooms"><strong>My classrooms</strong><span>${open.length} open now</span></a></li>
      <li><a href="/teachers/resources"><strong>Learning activities</strong><span>${activities.length} to choose from</span></a></li>
      <li class="off" aria-disabled="true"><strong>Classroom results</strong><span>Coming soon</span></li>
      <li><a href="/teachers/help"><strong>Help</strong><span>Getting started</span></a></li>
    </ul>
    <section id="classrooms">
      <h2>My classrooms</h2>
      ${open.length ? html`<ul class="session-list">${open.map(row)}</ul>` : html`<p class="muted">Nothing open. Choose an activity to start a classroom.</p>`}
      ${past.length ? html`<details class="past"><summary>Ended (${past.length})</summary><ul class="session-list">${past.map(row)}</ul>
        <p class="small">Ended classrooms are deleted automatically a day later.</p></details>` : ''}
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
    <p class="eyebrow"><a href="/teachers/dashboard">My classrooms</a> / ${activity.title}</p>
    ${open
      ? html`<h1>Your classroom is ready!</h1>
        <section class="code-hero" aria-label="Class code">
          <div><p class="small">Ask pupils to go to <strong>${'/join'}</strong> and enter this code</p>
            <p class="code-big" aria-label="Class code ${c.code.split('').join(' ')}">${c.code}</p></div>
          <div class="code-meta">
            <p class="waiting"><span id="count">${participants.length}</span> joined${participants.length ? '' : ' · waiting for pupils'}${c.locked ? ' · joining closed' : ''}</p>
            <p>${c.locked ? action('unlock', 'Reopen joining') : action('lock', 'Close joining')} ${action('end', 'End classroom', '', 'btn btn-danger')}</p>
          </div>
        </section>`
      : html`<h1>${c.label}</h1><p class="alert alert-ok">This classroom has ended. Its code no longer works.</p>`}

    <section class="split wide-left" id="live" data-classroom="${c.id}" data-step="${c.step}">
      <div>
        <h2>Step ${c.step + 1} of ${activity.steps.length}: ${step.title}</h2>
        <div class="panel teach">
          <h3>Say to the class</h3>
          ${step.teacherScript.map((line) => html`<p>${line}</p>`)}
          <h3>Pupils see</h3>
          <p class="quote">${step.studentPrompt}</p>
          ${tally
            ? html`<h3>Answers <span class="muted">(<span id="answered">${answered}</span> of <span id="total">${participants.length}</span>)</span></h3>
              <ol class="tally">${step.choices.map((choice, i) => html`<li><span>${choice}</span>
                <span class="bar"><span class="bar-fill" data-tally="${i}" data-n="${tally[i]}"></span></span>
                <strong data-tally-n="${i}">${tally[i]}</strong></li>`)}</ol>
              <p class="small">${step.discuss || ''}</p>`
            : html`<p class="small">Discussion step. Nothing for pupils to send.</p>`}
        </div>
        ${open
          ? html`<p class="step-nav">
              ${c.step > 0 ? action('step', '← Previous step', c.step - 1) : ''}
              ${c.step < activity.steps.length - 1 ? action('step', 'Next step →', c.step + 1, 'btn') : action('end', 'Finish and end session', '', 'btn')}
            </p>`
          : ''}
      </div>
      <aside>
        <h2>Joined</h2>
        ${participants.length
          ? html`<ul class="roster" id="roster">${participants.map((p) => html`<li data-pid="${p.id}">
              <span class="dot ${Number.isInteger(p.responses[step.id]) ? 'on' : ''}" aria-hidden="true"></span>
              <span>${p.nickname}</span>
              ${open ? action('remove', 'Remove', p.id, 'linkish') : ''}</li>`)}</ul>`
          : html`<p class="muted" id="roster-empty">Nobody has joined yet.</p>`}
        <p class="small">Nicknames are random. Nobody is identified.</p>
      </aside>
    </section>`,
  });
}

const ACT_IMG = { 'colour-and-emotion': '/assets/masterworks/mw-reveal.jpg', 'first-look': '/assets/masterworks/mw-binder.jpg', 'my-favourite': '/assets/masterworks/mw-plaza.jpg' };
const ACT_GOAL = { 'colour-and-emotion': 'Notice how colour makes a picture feel.', 'first-look': 'Look closely before talking.', 'my-favourite': 'Say what draws you to a picture.' };

export function resourceIndex(ctx, { resources, activities, error }) {
  return layout({
    title: 'Learning activities',
    ctx,
    body: html`
    <h1>Choose an activity</h1>
    ${alert(error)}
    <ul class="act-grid">${activities.map((a) => html`<li class="act">
      <img src="${ACT_IMG[a.id] || '/assets/masterworks/mw-plaza.jpg'}" alt="" width="928" height="522" loading="lazy">
      <div class="act-body">
        <h2>${a.title}</h2>
        <p class="act-goal">${ACT_GOAL[a.id] || ''}</p>
        <p class="act-meta"><span>${a.duration}</span><span>${a.ages.replace('Suggested ages', 'Ages')}</span></p>
        <form method="post" action="/teachers/classrooms" class="act-form">
          ${csrfField(ctx)}<input type="hidden" name="activityId" value="${a.id}">
          <label for="l-${a.id}" class="vh">Class name</label>
          <input id="l-${a.id}" name="label" maxlength="40" placeholder="Class name (optional)" autocomplete="off">
          <button class="btn" type="submit">Start a classroom</button>
        </form>
      </div></li>`)}</ul>
    <details class="past"><summary>Lesson plans and teaching notes (drafts)</summary>
      <ul class="resource-list">${resources.map((r) => html`<li><a href="/teachers/resources/${r.id}"><strong>${r.title}</strong></a><span>${r.summary}</span></li>`)}</ul>
    </details>`,
  });
}

export function helpPage(ctx) {
  return layout({
    title: 'Help',
    ctx,
    body: html`
    <h1>Getting started</h1>
    <ol class="help-steps">
      <li><b>1</b><div><h2>Choose an activity</h2><p>Open <a href="/teachers/resources">Activities</a>, pick one and press <em>Start a classroom</em>.</p></div></li>
      <li><b>2</b><div><h2>Show the code</h2><p>A big six-character code appears. Put it on the class screen.</p></div></li>
      <li><b>3</b><div><h2>Pupils join</h2><p>They open the join page, type the code, and get a random nickname. They never type their name.</p></div></li>
      <li><b>4</b><div><h2>Run the activity</h2><p>Read the short prompts aloud, press <em>Next step</em>, and watch answers arrive as anonymous totals.</p></div></li>
    </ol>
    <h2>Good to know</h2>
    <ul class="ticks">
      <li>A code works for three hours, or until you end the classroom.</li>
      <li>A code gives pupils no access to teacher pages.</li>
      <li>Joining from inside MASTERWORKS on Roblox is coming. For now pupils join in a web browser.</li>
      <li>Saved classroom results are coming. Today you see live answers only.</li>
    </ul>
    <p><a class="btn" href="/teachers/resources">Choose an activity</a></p>`,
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
      <p class="small">No name needed.</p>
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
