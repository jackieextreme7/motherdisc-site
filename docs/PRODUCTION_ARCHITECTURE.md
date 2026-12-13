# Production architecture: website and MASTERWORKS classroom (plan, 2026-12-13)

Status: PLAN. Only the public static site is built for hosting (`docs/DEPLOY.md`). The classroom backend below is not built, hosted or tested. It must not be described as working until the acceptance tests pass against a published Roblox test experience.

## Why this shape
- Cloudflare Pages (free) serves `public/`. Pages Functions (Workers) add the server endpoints. Free Workers allow only about 10 ms of CPU per request, so password hashing (scrypt) cannot run there. That rules out the local portal's own accounts.
- Supabase (free) provides teacher sign-in (Supabase Auth, signups disabled, owner invites each teacher), the persistent Postgres database, and the classroom logic as SQL functions. The Worker stays thin: it checks the caller, validates input, calls the database, returns JSON.
- The Roblox game server is the only Roblox-side caller. Students have no accounts and no browser involvement.

```
Teacher browser -- HTTPS --> Cloudflare Pages (static) + Functions (/api/edu/v1, /teachers)
                                   |  service key stays in Worker secrets
                                   v
                              Supabase Postgres (sessions, codes, roster, commands, aggregates)
                                   ^
MASTERWORKS Roblox server -- HttpService, HMAC-signed --> Functions (/game/v1)
```

## Reconciled with the existing documents
- Keeps the contract in `MASTERWORKS-src/docs/design/classroom-backend-contract.md` as the source of truth (endpoints, HMAC headers, link code, join code, ticket, retention, failure rules).
- Replaces the website's local prototype. That prototype (code-only join, answers in a browser tab) is a local preview only and is removed from production. Per the owner's directive, there is no browser-based stand-in for the game.
- Changes to the contract, to be agreed with the MASTERWORKS Game Director: (1) the website session cookie is issued by the Worker after Supabase Auth sign-in; (2) rate limits and nonce replay checks live in Postgres, because Worker memory does not persist between requests; (3) the first version ships without reserved-server routing (see below).

## What must be proven in Roblox before more is built
These are the contract's UNVERIFIED items. The Game Director or owner proves them in a published test experience; the website never touches Studio.
1. U1: `HttpService` may call our `*.pages.dev` HTTPS address from a live server, and the per-server request limit.
2. U5: a secret can be held without being visible in scripts (Roblox Secrets store). If not available the HMAC key cannot ship and the design stops here.
3. U2/U3/U6: reserved-server routing and teleport data. If any fails, version 1 should be a single classroom server per session, created by the teacher's chosen server, with the code validated in that server.
4. U10: Roblox rules for classroom use by under-13 players.

## Build order once accounts exist
1. Supabase project (owner). Disable public signups. Invite one test teacher.
2. Schema and SQL functions in `supabase/migrations`, tested locally against Postgres before touching the hosted project.
3. Worker endpoints: `/api/edu/v1/*` (cookie + CSRF) and `/game/v1/*` (HMAC, timestamp window, nonce store).
4. Educator pages call the API. The existing look and the simplified journey (sign in, start a classroom, choose activity, code, monitor) stay.
5. Director builds the Roblox side against the contract; both sides run the acceptance tests in the contract section 11 plus the ten checks in the owner's directive.

## Secrets and keys (nothing in the repo)
Cloudflare Worker secrets: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `MW_KEY_1`, `MW_KEY_2`, `SESSION_SECRET`. Roblox: the HMAC key in the Secrets store. The browser gets none of them. The Supabase anon key may appear in browser code only if Row Level Security denies everything to it; the plan keeps all database access in the Worker, so it is not needed in the browser at all.

## Free-tier limits to watch
Workers free: 100,000 requests/day, 10 ms CPU. A running classroom server makes roughly 15 requests/min (contract section 6), so 100,000 requests covers over 100 classroom-hours a day. Supabase free: pauses a project after a week of inactivity and has small database and bandwidth caps. Classes would hit a cold database on the first morning request; a free scheduled ping keeps it awake. Neither limit is checked in practice yet.

## Privacy
Students: no accounts, names, emails or free text; participants are per-session aliases. Teachers' emails sit only in Supabase Auth. Retention follows the contract (session 30 days, roster 24 hours, audit 90 days). No claim of COPPA, FERPA or GDPR compliance is made; external review is required before any school use. No Robux, paid random items or purchase prompts appear in classroom activities.
