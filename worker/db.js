// Database access through Supabase's REST interface (PostgREST). Uses the secret key, which only exists as a Worker secret.
export function supabaseDb(env, fetchImpl = fetch) {
  const base = env.SUPABASE_URL.replace(/\/$/, '');
  const h = (extra = {}) => ({ apikey: env.SUPABASE_SECRET_KEY, authorization: `Bearer ${env.SUPABASE_SECRET_KEY}`, 'content-type': 'application/json', ...extra });
  async function call(path, init) {
    const r = await fetchImpl(`${base}/rest/v1/${path}`, init);
    if (!r.ok) throw new Error(`db ${r.status}`);
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  }
  const rpc = (name, args) => call(`rpc/${name}`, { method: 'POST', headers: h(), body: JSON.stringify(args) });
  const q = (v) => encodeURIComponent(v);
  const one = async (p) => (await call(p, { headers: h() }))[0] || null;
  const patch = (table, where, body) => call(`${table}?${where}`, { method: 'PATCH', headers: h({ prefer: 'return=minimal' }), body: JSON.stringify(body) });
  const insert = (table, row) => call(table, { method: 'POST', headers: h({ prefer: 'return=minimal' }), body: JSON.stringify(row) });
  return {
    addNonce: (n) => rpc('add_nonce', { p_nonce: n }),
    rateHit: (key, windowSec, limit, dry = false) => rpc('rate_hit', { p_key: key, p_window: windowSec, p_limit: limit, p_dry: dry }),
    idemGet: (key) => one(`idem?key=eq.${q(key)}&select=status,body`),
    idemPut: (key, status, body) => call('idem', { method: 'POST', headers: h({ prefer: 'resolution=ignore-duplicates,return=minimal' }), body: JSON.stringify({ key, status, body }) }),
    sessionByCode: (code) => one(`sessions?join_code=eq.${q(code)}&select=*`),
    session: (id) => one(`sessions?id=eq.${q(id)}&select=*`),
    sessionsByTeacher: (tid) => call(`sessions?teacher_id=eq.${q(tid)}&order=created_at.desc&limit=30&select=id,join_code,title,state,locked,created_at`, { headers: h() }),
    createSession: (row) => insert('sessions', row),
    updateSession: (id, p) => patch('sessions', `id=eq.${q(id)}`, p),
    bump: (id, col) => rpc('bump_counter', { p_sid: id, p_col: col }),
    addCommand: (sid, seq, type, args) => insert('commands', { session_id: sid, seq, type, args }),
    commandsAfter: (sid, after) => call(`commands?session_id=eq.${q(sid)}&seq=gt.${Number(after) || 0}&order=seq&limit=50&select=seq,type,args`, { headers: h() }),
    addRoster: (sid, rows) => rows.length ? insert('roster', rows.map((r) => ({ session_id: sid, alias: r.alias, event: r.event }))) : null,
    roster: (sid) => call(`roster?session_id=eq.${q(sid)}&order=id&limit=500&select=alias,event,at`, { headers: h() }),
    putTicket: (row) => insert('tickets', row),
    takeTicket: async (ticket, userId) => (await rpc('take_ticket', { p_ticket: ticket, p_user: userId }))?.[0] || null,
  };
}
