// Local entry point. Nothing here is deployed anywhere; see docs/PLAN_AND_STATUS.md.
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore } from './store.js';
import { createApp } from './app.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT || 4193);
const host = process.env.HOST || '127.0.0.1';

const store = createStore({ file: process.env.DATA_FILE || path.join(root, 'data', 'portal.json') });
const app = createApp({
  store,
  secureCookies: process.env.SECURE_COOKIES === '1', // set to 1 behind HTTPS
  trustProxy: process.env.TRUST_PROXY === '1',
});

setInterval(() => app.portal.purge(), 10 * 60 * 1000).unref();
app.portal.purge();

http.createServer(app).listen(port, host, () => {
  console.log(`MOTHERDISC site: http://${host}:${port}/`);
});
