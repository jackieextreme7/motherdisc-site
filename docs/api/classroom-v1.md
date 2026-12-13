# Classroom API v1: website side answer to the MASTERWORKS draft contract (2026-12-13)

Status: AGREEMENT DRAFT. Nothing is hosted or built. Source of truth for endpoints, HMAC, codes and retention stays `MASTERWORKS-src/docs/design/classroom-backend-contract.md`. This file lists only the website's deltas and extra detail. Examples: `classroom-v1.examples.json`.

## 1. Base URL
`https://<project>.pages.dev/game/v1` (placeholder; the real host exists only after the owner connects Cloudflare Pages, see `docs/DEPLOY.md`). Educator API: `/api/edu/v1`. Use a config value for the host; do not hard-code it.

## 2. Deltas from the draft
1. **Polling, not long-poll.** One short poll per classroom server: `GET /sessions/{id}/commands?after=SEQ` every 3 s while a lesson is running, every 10 s while waiting in the lobby; add up to 20% jitter. Responses return immediately (`{"commands":[],"serverNow":...}`). Reason: free Workers quotas.
2. **Heartbeat** every 5 s while running (as drafted); every 15 s while idle in a session. Server is stale after 20 s without one.
3. **Rate limits and nonce replay are stored in the database**, so they hold across Worker instances. Limits as drafted. Over limit: HTTP 429 with `Retry-After`.
4. **Errors**: `{ "ok": false, "reason": "<code>" }` for game endpoints. Codes: `not_available` (any join/ticket/link failure, deliberately generic), `bad_request`, `bad_signature`, `stale_timestamp`, `replayed_nonce`, `rate_limited`, `forbidden`, `session_ended`, `server_error`. HTTP: 400, 401 (signature/timestamp/nonce), 403, 404, 410 (ended), 429, 5xx. Treat any 5xx/timeout as "backend unavailable".
5. **Signature**: as drafted. `path` is the URL path without host or query string (e.g. `/game/v1/join/validate`); `sha256(body)` is lowercase hex of the raw request bytes (empty body: hash of empty string). Content-Type `application/json`. Timestamp window 60 s, nonce 16 random bytes hex, remembered 10 min.
6. **v1 routing**: until U2/U3/U6 are proven in Roblox, `route` is always `{ "reservedServerId": null }` and the code is validated inside the server that will host the lesson (one classroom server per session). The reserved-server fields stay in the schema so v1 clients keep working later.
7. **Teacher control from the website** uses commands `start|pause|resume|next|spotlight|lock|unlock|admit|deny|admitAll|remove|rotateCode|end` as drafted. `discussion` and `extend` are accepted but optional for the game.
8. **Idempotency**: every POST accepts an optional `requestId` (UUID); a repeated `requestId` within 10 min returns the first response.
9. **Teacher link** via in-game link code stays as drafted (educator confirms the Roblox account name on the website). The website never sees student names.

## 2b. Amendment (accepted 2026-12-13): bearer key for Roblox
A Roblox Secret (`HttpService:GetSecret`) is opaque to Luau, so a game server cannot compute an HMAC with it. Therefore `/game/v1/*` accepts either credential:
- **Roblox variant (v1 default):** header `X-MW-Key: <long random secret>` over TLS, plus `X-MW-Timestamp`, `X-MW-Nonce` (16 random bytes hex) and, on POSTs, `requestId`. No signature. Two keys valid at once for rotation; compared in constant time; the key is never logged or echoed.
- **HMAC variant (optional, non-Roblox callers such as the mock/tests):** `X-MW-Key-Id` + `X-MW-Signature` as in section 2 above.
Both variants require the 60 s timestamp window and nonce replay rejection. The bearer variant is weaker (a leaked key can be used directly, there is no body integrity beyond TLS), so: keys are long (at least 32 random bytes), per environment, rotated at least every 90 days, revoked at once on suspicion, and the server applies its per-key and per-session rate limits.
`requireApproval` defaults to **false** in v1, and the website will not offer it until the in-game approval flow exists (the game refuses `requireApproval=true`).
`join/validate` success carries the spec: `{ ok, sessionId, alias, requireApproval, sessionSpec: {lessonId, workIds, durationMin, capacity, activities[], accessibility}, route, ticket }`, so the game need not call `/spec` first.

## 2c. Decision (2026-12-13): teacher is web-only in v1
The website never collects, stores or sends a teacher's Roblox UserId. `sessionSpec` has no `teacherUserId`; `ticket/redeem` always returns `role: "student"`. The in-game teacher panel works only for offline/local sessions. Hosted sessions are driven from the teacher portal through commands (Start, Pause, Next, Lock, Remove, End) that the game polls. The link-code endpoints (`/link/redeem`, educator `/link-codes`) are therefore not part of v1; the mock returns `not_available` for `/link/redeem`.

## 3. Secrets
Website side: two keys, `MW_KEY_1`/`MW_KEY_2`, stored only as Worker secrets. Game side: Roblox Secrets store if U5 is confirmed; if it is not available the key must not ship and v1 stops. Rotation as drafted: two active ids, rotate every 90 days, old key rejected 24 h after the new key is live. The owner creates and hands over keys; the website never emails or commits them.

## 4. Activity catalogue (what teachers choose from)
The website owns the list of selectable activities. The game owns how each activity plays. Website record:
```
{ "activityId": "colour-and-emotion", "title": "...", "objective": "one sentence", "durationMin": 15,
  "ages": "6-11", "workIds": ["<catalogue artwork id>", ...], "gameActivityType": "<your id>", "version": 1 }
```
The game receives, in `/sessions/{id}/spec`, `activities: [{activityId, gameActivityType, workIds, durationMin}]` and decides the rest. Needed from the Director: (a) the list of lesson ids and the in-game activity types you can run; (b) a stable file of artwork ids with `roblox.usableInGame` true (the website validates `workIds` against it; a copy checked in here, regenerated on request). The website will not state art-history facts; teacher-facing lesson text stays the Director's draft until reviewed.

## 5. Progress the game sends (aggregates only)
`POST /sessions/{id}/heartbeat` as drafted, with one extra object per activity:
```
"activity": { "id": "colour-and-emotion", "state": "running|finished", "started": 24, "finished": 19,
              "correctFirstTry": 11, "attempts": 38, "hintsHist": [10,6,2,1], "medianSec": 140 },
"choices": { "feeling:calm": 7, "feeling:excited": 5 },
"playersPresent": 26, "clockRemainingSec": 612
```
Counts only: no alias, no UserId, no per-student rows, no free text. Roster events (`join|leave|removed` with alias) go to `/sessions/{id}/roster` as drafted. The website derives percentages.

## 6. What the teacher portal shows
Class code (large) and state; joined count and aliases (no names); admit/deny/remove when approval is on; per-activity started/finished, percent correct first try, median time, hint use, choices bars; a "stale" badge after 20 s without heartbeat; buttons Start, Pause, Next, Lock, End. Saved results (30 days) are listed per session. Nothing is shown that the game did not send.

## 7. Mock for testing before deploy
`classroom-v1.examples.json` holds request and response examples for every endpoint, including failures. A local mock that verifies signatures can be built from it; ask if the game worker wants one in this repo (`tools/mock_game_api.mjs`).

## 7b. Mock server (built)
Run: `node tools/mock_game_api.mjs` (default `http://127.0.0.1:8787/game/v1`, key id `1` secret `mock-key-1-not-a-secret`, id `2` `mock-key-2-not-a-secret`; override with `PORT`, `MW_KEY_1`, `MW_KEY_2`). It verifies HMAC, the 60 s window and nonce replay, and implements join/validate, ticket/redeem, route/claim, spec, commands, ack, heartbeat, roster, end. Local helpers (unsigned, mock only): `POST /mock/sessions` returns `{sessionId, joinCode}`; `POST /mock/sessions/:id/commands` `{type,args}` queues a teacher command; `GET /mock/sessions/:id` shows state. It is not the real backend and keeps everything in memory. Roblox cannot call 127.0.0.1 from a live server; use it from Studio only if the owner permits, or test the signer in plain Luau against the examples.

## 8. Order of work
No backend is deployed yet. Website work starts after the owner creates the Cloudflare and Supabase accounts and the Director reports U1 and U5 from a published test experience. Until then, build the game client against the mock.
