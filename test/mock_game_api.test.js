import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { createMock, KEYS } from '../tools/mock_game_api.mjs';

async function boot(now) {
  const m = createMock({ now }); await new Promise((r) => m.server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${m.server.address().port}`;
  let n = 0;
  const call = async (method, path, obj, opts = {}) => {
    const body = obj ? JSON.stringify(obj) : '';
    const ts = String(opts.ts ?? now()), nonce = opts.nonce ?? crypto.randomBytes(16).toString('hex') + n++;
    const sig = crypto.createHmac('sha256', opts.key ?? KEYS[1]).update([method, path.split('?')[0], ts, nonce, crypto.createHash('sha256').update(body).digest('hex')].join('\n')).digest('hex');
    const r = await fetch(base + path, { method, body: body || undefined, headers: { 'content-type': 'application/json', 'x-mw-key-id': '1', 'x-mw-timestamp': ts, 'x-mw-nonce': nonce, 'x-mw-signature': sig } });
    return { status: r.status, json: await r.json() };
  };
  return { m, base, call, close: () => m.server.close() };
}

test('mock: signatures, replay, window, join, ticket, commands', async () => {
  let t = 1_000_000; const now = () => t;
  const { m, base, call, close } = await boot(now);
  const mk = await (await fetch(base + '/mock/sessions', { method: 'POST', body: '{}' })).json();
  assert.equal((await call('POST', '/game/v1/join/validate', { code: 'XXXXXX', userId: 1 })).json.reason, 'not_available');
  assert.equal((await call('POST', '/game/v1/join/validate', { code: mk.joinCode, userId: 1 }, { key: 'wrong' })).json.reason, 'bad_signature');
  assert.equal((await call('POST', '/game/v1/join/validate', { code: mk.joinCode, userId: 1 }, { ts: t - 120 })).json.reason, 'stale_timestamp');
  const nonce = 'abc123abc123abc123abc123abc123ab';
  assert.equal((await call('POST', '/game/v1/join/validate', { code: mk.joinCode, userId: 2 }, { nonce })).status, 200);
  assert.equal((await call('POST', '/game/v1/join/validate', { code: mk.joinCode, userId: 2 }, { nonce })).json.reason, 'replayed_nonce');
  const ok = await call('POST', '/game/v1/join/validate', { code: mk.joinCode, userId: 3 });
  assert.equal(ok.json.ok, true);
  assert.ok(Array.isArray(ok.json.sessionSpec.activities));
  assert.equal((await call('POST', '/game/v1/ticket/redeem', { ticket: ok.json.ticket, userId: 3 })).json.role, 'student');
  assert.equal((await call('POST', '/game/v1/ticket/redeem', { ticket: ok.json.ticket, userId: 3 })).json.reason, 'not_available');
  await fetch(`${base}/mock/sessions/${mk.sessionId}/commands`, { method: 'POST', body: JSON.stringify({ type: 'start' }) });
  const cmds = await call('GET', `/game/v1/sessions/${mk.sessionId}/commands?after=0`);
  assert.equal(cmds.json.commands[0].type, 'start');
  assert.equal((await call('GET', `/game/v1/sessions/${mk.sessionId}/commands?after=1`)).json.commands.length, 0);
  assert.equal((await call('POST', `/game/v1/sessions/${mk.sessionId}/heartbeat`, { phase: 'running' })).json.ok, true);
  await call('POST', `/game/v1/sessions/${mk.sessionId}/end`, { reason: 'teacher' });
  assert.equal((await call('POST', '/game/v1/join/validate', { code: mk.joinCode, userId: 9 })).json.reason, 'not_available');
  assert.equal((await call('GET', `/game/v1/sessions/${mk.sessionId}/spec`)).status, 410);
  for (let i = 0; i < 5; i++) await call('POST', '/game/v1/join/validate', { code: 'BADBAD', userId: 77 });
  assert.equal((await call('POST', '/game/v1/join/validate', { code: 'BADBAD', userId: 77 })).status, 429);
  // bearer-key variant (Roblox Secrets)
  const bearer = async (key, nonceSuffix) => (await fetch(base + '/game/v1/join/validate', { method: 'POST', body: JSON.stringify({ code: 'ZZZZZZ', userId: 5 }), headers: { 'content-type': 'application/json', 'x-mw-key': key, 'x-mw-timestamp': String(t), 'x-mw-nonce': 'bearer' + nonceSuffix } }));
  assert.equal((await bearer(KEYS[2], 'a')).status, 404); // authenticated, code simply not available
  assert.equal((await bearer('nope', 'b')).status, 401);
  close();
});
