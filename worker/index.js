// MOTHERDISC edge Worker. Static pages are served straight from assets;
// this script only runs for the API paths (see run_worker_first in wrangler.jsonc).
import { json } from './lib.js';
import { supabaseDb } from './db.js';
import { handleGame } from './game.js';
import { handleEdu } from './edu.js';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const isGame = pathname.startsWith('/game/v1/'), isEdu = pathname.startsWith('/api/edu/v1/');
    if (!isGame && !isEdu) return env.ASSETS.fetch(request);
    if (!env.SUPABASE_URL || !env.SUPABASE_SECRET_KEY) return json(503, { ok: false, reason: 'not_available' });
    if (pathname === '/api/edu/v1/health') {
      // setup check: which settings exist (true/false only) and whether the database answers. No values are shown.
      const have = { SUPABASE_URL: !!env.SUPABASE_URL, SUPABASE_SECRET_KEY: !!env.SUPABASE_SECRET_KEY, SUPABASE_PUBLISHABLE_KEY: !!env.SUPABASE_PUBLISHABLE_KEY, MW_KEY_1: !!env.MW_KEY_1 && env.MW_KEY_1.length >= 32 };
      let dbStatus = 'skipped';
      if (have.SUPABASE_URL && have.SUPABASE_SECRET_KEY) {
        try { const r = await fetch(`${env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/rpc/rate_hit`, { method: 'POST', headers: { apikey: env.SUPABASE_SECRET_KEY, authorization: `Bearer ${env.SUPABASE_SECRET_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ p_key: 'health', p_window: 60, p_limit: 5, p_dry: true }) }); dbStatus = r.status; if (!r.ok) dbStatus += ' ' + (await r.text()).slice(0, 200); } catch { dbStatus = 'unreachable'; }
      }
      return json(200, { ok: true, have, dbStatus });
    }
    try {
      const db = supabaseDb(env);
      return isGame ? await handleGame(request, env, db) : await handleEdu(request, env, { db });
    } catch {
      return json(500, { ok: false, reason: 'server_error' }); // never leak internals
    }
  },
};
