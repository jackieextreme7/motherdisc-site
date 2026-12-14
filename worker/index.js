// MOTHERDISC edge Worker. Static pages are served straight from assets;
// this script only runs for the API paths below (see run_worker_first).
// v0: placeholder that answers "not available". The classroom API is not built yet.
const json = (status, body) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
});

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/game/v1/') || pathname.startsWith('/api/edu/v1/')) {
      return json(404, { ok: false, reason: 'not_available' });
    }
    return env.ASSETS.fetch(request);
  },
};
