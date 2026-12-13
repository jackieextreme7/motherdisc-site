// Teacher-only resources. This directory is outside public/, so nothing in it
// can be fetched as a static file; app.js serves it only to a signed-in teacher.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'lessons');

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = (s) =>
  escapeHtml(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

// Enough Markdown for the lesson plans: headings, flat lists, block quotes,
// pipe tables and paragraphs. Everything is escaped before any tag is added.
export function renderMarkdown(md) {
  const out = [];
  let list = false;
  let quote = [];
  let table = [];
  const flush = () => {
    if (list) out.push('</ul>');
    list = false;
    if (quote.length) out.push(`<blockquote class="callout">${quote.map((q) => `<p>${inline(q)}</p>`).join('')}</blockquote>`);
    quote = [];
    if (table.length) {
      const rows = table.filter((r) => !/^\|[\s|:-]+\|$/.test(r)).map((r) => r.slice(1, -1).split('|').map((c) => c.trim()));
      const [head, ...body] = rows;
      out.push(`<div class="table-scroll"><table class="status-table"><thead><tr>${head.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${body
        .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`)
        .join('')}</tbody></table></div>`);
    }
    table = [];
  };
  for (const raw of md.split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith('- ')) {
      if (!list) {
        flush();
        out.push('<ul>');
        list = true;
      }
      out.push(`<li>${inline(line.slice(2))}</li>`);
    } else if (line.startsWith('>')) {
      if (!quote.length) flush();
      quote.push(line.replace(/^>\s?/, ''));
    } else if (line.startsWith('|')) {
      if (!table.length) flush();
      table.push(line);
    } else {
      flush();
      const h = /^(#{1,3})\s+(.*)$/.exec(line);
      if (h) {
        if (h[1].length > 1) out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`);
      } else if (line) out.push(`<p>${inline(line)}</p>`);
    }
  }
  flush();
  return out.join('\n');
}

const LESSON_NOTE = `<blockquote class="callout"><p><strong>Where this plan stands.</strong> It was written by the MASTERWORKS team for the in-game Classroom mode, which is designed but not built. The timed sequences below cannot be run in the game yet. The objectives, featured works and discussion questions can be used now, alongside the live activities in this portal.</p></blockquote>`;

const lessons = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith('.md'))
  .sort()
  .map((file) => {
    const md = fs.readFileSync(path.join(DIR, file), 'utf8');
    const title = (/^#\s+(.*)$/m.exec(md) || [, file])[1];
    const age = (/^Suggested age range:\s*([\d-]+)/m.exec(md) || [, ''])[1];
    const objectives = (/## Learning objectives\s+([\s\S]*?)\n## /.exec(md) || [, ''])[1]
      .split('\n')
      .filter((l) => l.startsWith('- '))
      .map((l) => l.slice(2));
    return {
      id: file.replace(/\.md$/, ''),
      kind: 'lesson',
      title,
      meta: `Draft plan · suggested ages ${age.replace('-', '–')} · 15, 30 or 45 minutes`,
      summary: objectives[0] || '',
      body: LESSON_NOTE + renderMarkdown(md),
    };
  });

const guides = [
  {
    id: 'classroom-setup',
    kind: 'guide',
    title: 'Classroom setup',
    summary: 'What you need in the room, and a five-minute check before pupils arrive.',
    body: `
<h2>What you need</h2>
<ul>
<li>One screen the whole class can see, for the painting and for the join code.</li>
<li>A device with a web browser for each pupil or pair. Phones, tablets and laptops all work; nothing is installed.</li>
<li>Your own device, signed in to this portal.</li>
</ul>
<p>The live activities in this portal do not need Roblox. They ask the class to look at one painting together and tap an answer. You can show the painting from the game once it is published, or from the website of the museum that holds it.</p>
<h2>Before pupils arrive</h2>
<ul>
<li>Sign in and open <strong>Classroom sessions</strong>.</li>
<li>Find each painting you plan to show and have it ready on the class screen.</li>
<li>Decide whether pupils work alone or in pairs. Pairs halve the number of devices and double the talking.</li>
<li>Check the school network allows this site.</li>
</ul>
<h2>Starting</h2>
<ul>
<li>Choose an activity, give the session a label that means something to you, and press <strong>Create join code</strong>. Do not put pupils’ names in the label.</li>
<li>Put the code on the class screen. Pupils open the join page, type the code and receive a nickname.</li>
<li>When the count on your screen matches the room, press <strong>Close joining</strong>. The code then stops admitting anyone new.</li>
</ul>`,
  },
  {
    id: 'teacher-instructions',
    kind: 'guide',
    title: 'Running a session',
    summary: 'How steps, answers and tallies work, and how to keep the lesson about looking.',
    body: `
<h2>Steps</h2>
<p>Every activity is a short run of steps. Your screen shows what to say and do; pupils’ screens show only the question and the answers to tap. Pupils’ screens follow you: when you press <strong>Next step</strong> they move on within a few seconds.</p>
<h2>Answers</h2>
<ul>
<li>Pupils answer by tapping one choice. They can change their mind until you move on.</li>
<li>You see a total for each choice and a dot beside each nickname that has answered. You do not see which nickname chose what, and the portal does not know which pupil holds which nickname.</li>
<li>There is nowhere for a pupil to type, so nothing personal can be entered by accident.</li>
</ul>
<h2>Keeping it about looking</h2>
<ul>
<li>Give silent looking time before anyone taps. Thirty seconds feels long and is worth it.</li>
<li>Use the totals to start talk, not to score. Ask the smallest group to explain their choice first.</li>
<li>These activities have no right answers and state no facts about the paintings. If you add facts, check them against the holding museum’s own page.</li>
</ul>
<h2>Ending</h2>
<p>Press <strong>End session</strong>. The code stops working immediately and every pupil is signed out. The session and its answers are deleted automatically a day later.</p>`,
  },
  {
    id: 'classroom-management',
    kind: 'guide',
    title: 'Classroom management',
    summary: 'Closing the door, removing a device, and what to do when something goes wrong.',
    body: `
<h2>Controls you have</h2>
<ul>
<li><strong>Close joining / Reopen joining.</strong> Closing stops new devices from joining with the code. Pupils already in are unaffected.</li>
<li><strong>Remove.</strong> Removes one nickname and signs that device out. Use it for a device that joined twice or should not be in the room. If joining is still open the device could join again, so close joining first.</li>
<li><strong>Previous step / Next step.</strong> Moves the whole class.</li>
<li><strong>End session.</strong> Ends everything at once.</li>
</ul>
<h2>If something goes wrong</h2>
<ul>
<li><strong>A pupil closed their browser.</strong> Reopen joining and let them join again. They will get a new nickname; remove the old one.</li>
<li><strong>More devices than pupils.</strong> Someone outside the room may have the code. Close joining, remove the extra nicknames, or end the session and start a new one for a fresh code.</li>
<li><strong>The code has expired.</strong> Codes last three hours at most. Start a new session.</li>
</ul>
<h2>What the code does not do</h2>
<p>A join code lets a device take part in one session. It cannot open this portal, see these notes, see other sessions or control the lesson. Only your signed-in account can do those things, so keep your password to yourself and sign out on shared computers.</p>
<h2>Safeguarding notes</h2>
<ul>
<li>Do not ask pupils to tell the class which nickname is theirs; the activities work without it.</li>
<li>Do not put names in session labels.</li>
<li>This preview has not had an external privacy or security review. Follow your school’s own policy on classroom technology.</li>
</ul>`,
  },
];

export const RESOURCES = [...guides, ...lessons];

export function getResource(id) {
  return RESOURCES.find((r) => r.id === id) || null;
}
