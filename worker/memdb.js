// In-memory stand-in with the same interface as supabaseDb. Used by tests only.
export function memDb(now = () => Date.now()) {
  const S = new Map(), C = [], R = [], T = new Map(), N = new Set(), RL = new Map(), I = new Map();
  return {
    _S: S, _C: C, _R: R,
    async addNonce(n) { if (N.has(n)) return false; N.add(n); return true; },
    async rateHit(key, win, limit, dry = false) {
      let r = RL.get(key);
      if (!r || r.at + win * 1000 <= now()) { if (dry) return 0; RL.set(key, { n: 1, at: now() }); return 0; }
      if (r.n >= limit) return Math.max(1, Math.ceil((r.at + win * 1000 - now()) / 1000));
      if (!dry) r.n++; return 0;
    },
    async idemGet(k) { return I.get(k) || null; },
    async idemPut(k, status, body) { if (!I.has(k)) I.set(k, { status, body }); },
    async sessionByCode(c) { return [...S.values()].find((s) => s.join_code === c) || null; },
    async session(id) { return S.get(id) || null; },
    async sessionsByTeacher(t) { return [...S.values()].filter((s) => s.teacher_id === t); },
    async createSession(row) { S.set(row.id, { alias_n: 0, cmd_seq: 0, locked: false, state: 'open', last_heartbeat: null, last_heartbeat_at: null, created_at: new Date(now()).toISOString(), ...row }); },
    async updateSession(id, p) { Object.assign(S.get(id), p); },
    async bump(id, col) { return ++S.get(id)[col]; },
    async addCommand(sid, seq, type, args) { C.push({ session_id: sid, seq, type, args }); },
    async commandsAfter(sid, after) { return C.filter((c) => c.session_id === sid && c.seq > after).map(({ seq, type, args }) => ({ seq, type, args })); },
    async addRoster(sid, rows) { rows.forEach((r) => R.push({ session_id: sid, alias: r.alias, event: r.event, at: new Date(now()).toISOString() })); },
    async roster(sid) { return R.filter((r) => r.session_id === sid); },
    async putTicket(row) { T.set(row.ticket, { ...row, used: false }); },
    async takeTicket(t, uid) { const r = T.get(t); if (!r || r.used || Date.parse(r.exp) <= now() || r.user_id !== uid) return null; r.used = true; return { session_id: r.session_id, alias: r.alias }; },
  };
}
