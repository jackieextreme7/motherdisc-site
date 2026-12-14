// Local test rig: static public/ + the real Worker handlers, with an in-memory database and a fake sign-in.
// node tools/dev_site.mjs   -> http://127.0.0.1:4194   (teacher: teacher@example.test / test-password-not-real)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { memDb } from '../worker/memdb.js';
import { handleGame } from '../worker/game.js';
import { handleEdu } from '../worker/edu.js';

const root = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..', 'public');
const db = memDb();
const env = { SUPABASE_URL: 'https://fake.local', SUPABASE_SECRET_KEY: 'x', MW_KEY_1: 'dev-key-1-' + 'x'.repeat(30), MW_KEY_2: 'dev-key-2-' + 'y'.repeat(30) };
const fetchImpl = async (u, init) => {
  const url = String(u), body = init.body ? JSON.parse(init.body) : {}, R = (s, o) => new Response(JSON.stringify(o), { status: s });
  if (url.includes('grant_type=password')) return body.email === 'teacher@example.test' && body.password === 'test-password-not-real' ? R(200, { access_token: 'at-t1', refresh_token: 'rt-t1' }) : R(400, {});
  if (url.includes('grant_type=refresh_token')) return R(200, { access_token: 'at-t1', refresh_token: 'rt-t1' });
  if (url.endsWith('/user')) return (init.headers.authorization || '') === 'Bearer at-t1' ? R(200, { id: 't1', email: 'teacher@example.test' }) : R(401, {});
  return R(404, {});
};
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.json': 'application/json' };
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1:4194');
  const chunks = []; for await (const c of req) chunks.push(c); const buf = Buffer.concat(chunks);
  if (url.pathname.startsWith('/game/v1/') || url.pathname.startsWith('/api/edu/v1/')) {
    const r = new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : buf });
    const out = url.pathname.startsWith('/game/') ? await handleGame(r, env, db) : await handleEdu(r, env, { db, fetchImpl });
    const h = {}; out.headers.forEach((v, k) => { if (k !== 'set-cookie') h[k] = v; });
    h['set-cookie'] = out.headers.getSetCookie().map((c) => c.replace('; Secure', ''));
    res.writeHead(out.status, h); return res.end(Buffer.from(await out.arrayBuffer()));
  }
  let p = path.join(root, decodeURIComponent(url.pathname)); if (p.endsWith(path.sep) || (fs.existsSync(p) && fs.statSync(p).isDirectory())) p = path.join(p, 'index.html');
  if (!p.startsWith(root) || !fs.existsSync(p)) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(fs.readFileSync(p));
}).listen(4194, '127.0.0.1', () => console.log('dev site on http://127.0.0.1:4194'));
