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
    try {
      const db = supabaseDb(env);
      return isGame ? await handleGame(request, env, db) : await handleEdu(request, env, { db });
    } catch {
      return json(500, { ok: false, reason: 'server_error' }); // never leak internals
    }
  },
};
