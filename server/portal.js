// Domain logic for the teacher portal and classroom codes. No HTTP in here:
// every rule about who may do what lives in these functions, and the HTTP
// layer (app.js) can only reach data through them.
import crypto from 'node:crypto';
import {
  randomToken,
  sha256,
  hashPassword,
  verifyPassword,
  DUMMY_HASH,
  randomCode,
  normaliseCode,
  safeEqual,
} from './security.js';
import { ACTIVITIES, getActivity } from './content/activities.js';

export const LIMITS = {
  inviteTtlMs: 7 * 24 * 60 * 60 * 1000,
  sessionTtlMs: 12 * 60 * 60 * 1000,
  classroomTtlMs: 3 * 60 * 60 * 1000, // a join code stops working 3 hours after creation
  endedRetentionMs: 24 * 60 * 60 * 1000, // ended classrooms are deleted after a day
  maxOpenClassroomsPerTeacher: 6,
  maxParticipants: 40,
  minPasswordLength: 12,
};

export class PortalError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

// Student nicknames are assigned by the server from these lists. Children are
// never asked to type a name, so the portal holds nothing that identifies them.
const NICK_A = ['Cobalt', 'Crimson', 'Ochre', 'Umber', 'Viridian', 'Indigo', 'Scarlet', 'Amber', 'Azure', 'Sienna',
  'Ivory', 'Jade', 'Coral', 'Violet', 'Saffron', 'Russet', 'Teal', 'Magenta', 'Olive', 'Pearl'];
const NICK_B = ['Easel', 'Palette', 'Canvas', 'Fresco', 'Mosaic', 'Sketch', 'Brush', 'Frame', 'Chisel', 'Pastel',
  'Charcoal', 'Gesso', 'Lantern', 'Compass', 'Plinth', 'Varnish', 'Stencil', 'Tapestry', 'Kiln', 'Quill'];

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}$/;

export function createPortal({ store, now = Date.now }) {
  const id = () => crypto.randomUUID();

  // ---------- teachers and invites ----------

  function createInvite(email) {
    email = String(email || '').trim().toLowerCase();
    if (!EMAIL_RE.test(email)) throw new PortalError('bad_email', 'That does not look like an email address.');
    if (store.find('teachers', (t) => t.email === email)) {
      throw new PortalError('exists', 'A teacher account already exists for that email.');
    }
    store.remove('invites', (i) => i.email === email);
    const token = randomToken();
    store.insert('invites', { tokenHash: sha256(token), email, expiresAt: now() + LIMITS.inviteTtlMs, usedAt: null });
    return { token, email };
  }

  function findInvite(token) {
    const invite = store.find('invites', (i) => i.tokenHash === sha256(String(token || '')));
    if (!invite || invite.usedAt || invite.expiresAt <= now()) return null;
    return invite;
  }

  function acceptInvite(token, { name, password }) {
    const invite = findInvite(token);
    if (!invite) throw new PortalError('bad_invite', 'This invitation link is not valid or has expired.', 403);
    name = String(name || '').trim().slice(0, 60);
    if (!name) throw new PortalError('bad_name', 'Please enter the name you want shown in the portal.');
    if (String(password || '').length < LIMITS.minPasswordLength) {
      throw new PortalError('weak_password', `Choose a password of at least ${LIMITS.minPasswordLength} characters.`);
    }
    if (String(password).length > 200) throw new PortalError('weak_password', 'That password is too long.');
    const teacher = store.insert('teachers', {
      id: id(),
      email: invite.email,
      name,
      passHash: hashPassword(password),
      createdAt: now(),
      disabled: false,
    });
    store.update(invite, { usedAt: now() });
    return teacher;
  }

  function setTeacherDisabled(email, disabled) {
    const teacher = store.find('teachers', (t) => t.email === String(email).toLowerCase());
    if (!teacher) throw new PortalError('not_found', 'No such teacher.', 404);
    store.update(teacher, { disabled });
    if (disabled) store.remove('sessions', (s) => s.teacherId === teacher.id);
    return teacher;
  }

  // ---------- teacher sessions ----------

  function login(email, password) {
    email = String(email || '').trim().toLowerCase();
    const teacher = store.find('teachers', (t) => t.email === email);
    const ok = verifyPassword(String(password || ''), teacher ? teacher.passHash : DUMMY_HASH);
    if (!teacher || !ok || teacher.disabled) return null;
    const token = randomToken();
    store.insert('sessions', {
      tokenHash: sha256(token),
      teacherId: teacher.id,
      csrf: randomToken(18),
      expiresAt: now() + LIMITS.sessionTtlMs,
    });
    return { token, teacher };
  }

  function teacherFromToken(token) {
    if (!token) return null;
    const session = store.find('sessions', (s) => s.tokenHash === sha256(token));
    if (!session || session.expiresAt <= now()) return null;
    const teacher = store.find('teachers', (t) => t.id === session.teacherId);
    if (!teacher || teacher.disabled) return null;
    return { teacher, session };
  }

  function logout(token) {
    if (token) store.remove('sessions', (s) => s.tokenHash === sha256(token));
  }

  function checkCsrf(session, supplied) {
    return Boolean(session && supplied && safeEqual(session.csrf, supplied));
  }

  // ---------- classrooms (teacher side) ----------

  const isOpen = (c) => !c.endedAt && c.expiresAt > now();

  function createClassroom(teacher, { label, activityId }) {
    label = String(label || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    if (!label) throw new PortalError('bad_label', 'Give the session a short label, such as "Year 5, Tuesday".');
    const activity = getActivity(activityId);
    if (!activity) throw new PortalError('bad_activity', 'Choose an activity from the list.');
    const open = store.filter('classrooms', (c) => c.teacherId === teacher.id && isOpen(c));
    if (open.length >= LIMITS.maxOpenClassroomsPerTeacher) {
      throw new PortalError('too_many', 'End one of your open sessions before starting another.');
    }
    let code;
    do code = randomCode();
    while (store.find('classrooms', (c) => c.code === code && isOpen(c)));
    return store.insert('classrooms', {
      id: id(),
      teacherId: teacher.id,
      label,
      activityId: activity.id,
      code,
      step: 0,
      locked: false,
      createdAt: now(),
      expiresAt: now() + LIMITS.classroomTtlMs,
      endedAt: null,
    });
  }

  // Every teacher action on a classroom goes through this ownership check.
  function ownClassroom(teacher, classroomId) {
    const c = store.find('classrooms', (x) => x.id === classroomId);
    if (!c || c.teacherId !== teacher.id) throw new PortalError('not_found', 'No such classroom session.', 404);
    return c;
  }

  function listClassrooms(teacher) {
    return store
      .filter('classrooms', (c) => c.teacherId === teacher.id)
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((c) => ({ ...c, open: isOpen(c), participantCount: activeParticipants(c.id).length }));
  }

  function activeParticipants(classroomId) {
    return store.filter('participants', (p) => p.classroomId === classroomId && !p.removed);
  }

  function classroomView(teacher, classroomId) {
    const c = ownClassroom(teacher, classroomId);
    const activity = getActivity(c.activityId);
    const participants = activeParticipants(c.id).sort((a, b) => a.joinedAt - b.joinedAt);
    const step = activity.steps[c.step];
    const tally = step.choices ? step.choices.map(() => 0) : null;
    if (tally) {
      for (const p of participants) {
        const r = p.responses[step.id];
        if (Number.isInteger(r)) tally[r] += 1;
      }
    }
    return { classroom: c, open: isOpen(c), activity, step, participants, tally };
  }

  function updateClassroom(teacher, classroomId, action, arg) {
    const c = ownClassroom(teacher, classroomId);
    if (action === 'end') {
      if (!c.endedAt) store.update(c, { endedAt: now() });
      return c;
    }
    if (!isOpen(c)) throw new PortalError('closed', 'This session has ended.');
    const activity = getActivity(c.activityId);
    if (action === 'lock') store.update(c, { locked: true });
    else if (action === 'unlock') store.update(c, { locked: false });
    else if (action === 'step') {
      const n = Number(arg);
      if (!Number.isInteger(n) || n < 0 || n >= activity.steps.length) {
        throw new PortalError('bad_step', 'That step does not exist.');
      }
      store.update(c, { step: n });
    } else if (action === 'remove') {
      const p = store.find('participants', (x) => x.id === arg && x.classroomId === c.id);
      if (!p) throw new PortalError('not_found', 'No such participant.', 404);
      store.update(p, { removed: true, tokenHash: null });
    } else {
      throw new PortalError('bad_action', 'Unknown action.');
    }
    return c;
  }

  // ---------- students ----------

  // Joining needs only the code. The result is a participant token that can
  // read the current step and answer it; it is not a teacher session and no
  // teacher function accepts it.
  function joinClassroom(codeInput) {
    const code = normaliseCode(codeInput);
    const c = store.find('classrooms', (x) => x.code === code && isOpen(x));
    const current = c ? activeParticipants(c.id) : [];
    if (!c || c.locked || current.length >= LIMITS.maxParticipants) {
      throw new PortalError('not_available', 'That code is not available right now. Check it with your teacher.', 404);
    }
    const taken = new Set(store.filter('participants', (p) => p.classroomId === c.id).map((p) => p.nickname));
    let nickname;
    for (let i = 0; i < 500 && (!nickname || taken.has(nickname)); i += 1) {
      nickname = `${NICK_A[crypto.randomInt(NICK_A.length)]} ${NICK_B[crypto.randomInt(NICK_B.length)]}`;
    }
    const token = randomToken();
    const participant = store.insert('participants', {
      id: id(),
      classroomId: c.id,
      tokenHash: sha256(token),
      nickname,
      joinedAt: now(),
      removed: false,
      responses: {},
    });
    return { token, participant, classroom: c };
  }

  function participantFromToken(token) {
    if (!token) return null;
    const p = store.find('participants', (x) => x.tokenHash && x.tokenHash === sha256(token));
    if (!p || p.removed) return null;
    const c = store.find('classrooms', (x) => x.id === p.classroomId);
    if (!c || !isOpen(c)) return null;
    return { participant: p, classroom: c };
  }

  // What a student is allowed to see: the student-facing half of the current
  // step only. Teacher notes never pass through this function.
  function studentView({ participant, classroom }) {
    const activity = getActivity(classroom.activityId);
    const step = activity.steps[classroom.step];
    return {
      nickname: participant.nickname,
      activityTitle: activity.title,
      stepNumber: classroom.step + 1,
      stepCount: activity.steps.length,
      stepId: step.id,
      title: step.title,
      prompt: step.studentPrompt,
      choices: step.choices || null,
      answer: Number.isInteger(participant.responses[step.id]) ? participant.responses[step.id] : null,
    };
  }

  function respond({ participant, classroom }, stepId, choice) {
    const activity = getActivity(classroom.activityId);
    const step = activity.steps[classroom.step];
    const n = Number(choice);
    if (step.id !== stepId) throw new PortalError('stale', 'Your teacher has moved on. Here is the current step.', 409);
    if (!step.choices || !Number.isInteger(n) || n < 0 || n >= step.choices.length) {
      throw new PortalError('bad_choice', 'Pick one of the answers shown.');
    }
    participant.responses[step.id] = n;
    store.save();
  }

  // ---------- housekeeping ----------

  function purge() {
    const t = now();
    store.remove('sessions', (s) => s.expiresAt <= t);
    store.remove('invites', (i) => i.expiresAt <= t || i.usedAt);
    const dead = new Set(
      store
        .filter('classrooms', (c) => (c.endedAt || c.expiresAt) + LIMITS.endedRetentionMs <= t)
        .map((c) => c.id),
    );
    if (dead.size) {
      store.remove('participants', (p) => dead.has(p.classroomId));
      store.remove('classrooms', (c) => dead.has(c.id));
    }
    return dead.size;
  }

  return {
    createInvite,
    findInvite,
    acceptInvite,
    setTeacherDisabled,
    login,
    teacherFromToken,
    logout,
    checkCsrf,
    createClassroom,
    listClassrooms,
    classroomView,
    updateClassroom,
    joinClassroom,
    participantFromToken,
    studentView,
    respond,
    purge,
    activities: ACTIVITIES,
  };
}
