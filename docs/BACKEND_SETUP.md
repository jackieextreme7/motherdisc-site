# Classroom backend: owner setup (one time)

Status: built and tested locally with an in-memory database and a fake sign-in (`node --test`, `node tools/dev_site.mjs`).
NOT yet tested against the real Supabase project or a published Roblox experience. Do not call classroom mode finished until that is done.

## 1. Database tables (once)
1. Supabase dashboard, SQL Editor, New query.
2. Paste the whole of `supabase/schema.sql`, click Run. (Safe to run again.)
3. Optional cleanup job: new query, paste `supabase/cron.sql`, Run. If it errors on `pg_cron`, skip it; old data can be purged by running `select purge_old();` by hand.

## 2. Worker variables (Cloudflare, Workers & Pages, motherdisc-site, Settings, Variables and Secrets)
| Name | Type | Value |
|---|---|---|
| `SUPABASE_URL` | Text | the Project URL |
| `SUPABASE_SECRET_KEY` | Secret | the `sb_secret_...` key |
| `SUPABASE_PUBLISHABLE_KEY` | set in `wrangler.jsonc` (public by design) | no dashboard step needed |
| `MW_KEY_1` | Secret | a new random key for Roblox (see below) |
| `MW_KEY_2` | Secret | leave empty until rotating |

Make a game key in PowerShell (it prints 64 random hex characters; paste it into Cloudflare as `MW_KEY_1` and later into the Roblox Secret; never into chat or the repo):
`$b = New-Object byte[] 32; [Security.Cryptography.RNGCryptoServiceProvider]::new().GetBytes($b); -join ($b | ForEach-Object { $_.ToString('x2') })` (works on Windows PowerShell 5.1)

## 3. Teachers
Supabase, Authentication, Sign In / Providers: public sign-ups OFF. Authentication, Users, Add user: email + password, tick Auto Confirm. Only users you add can sign in at /teachers/.

## 4. Smoke test (real site)
1. Open /teachers/, sign in, pick a lesson. A 6-character code appears.
2. Without a game connected the page says it is waiting for the game.
3. The Roblox side (published test experience, HttpService on, Secret `MW_KEY_1`) is what proves join, polling and heartbeat.
