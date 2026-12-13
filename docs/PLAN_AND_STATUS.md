# MOTHERDISC site: plan and status (2026-12-13)

The studio was Smootison Games and is being rebranded to **MOTHERDISC Interactive** (public name MOTHERDISC). Repo folder, branch and all technical names keep the old name on purpose. Nothing is deployed. No domain, hosting, account or spend exists.

## Overhaul (2026-12-13)
Visible copy cut by roughly three quarters. Game pages are now logo, art, one line, a "Coming to Roblox" marker and a short gallery. Parent guides were rewritten as one page (`/parents/`) of short questions and answers with no plot detail; difficult CITY 93 detail sits behind an optional disclosure, and the flashing-light warning stays visible. The teacher portal is now: sign in, Start a classroom, choose an activity (picture, aim, time, ages), big class code, live answers. Classroom results are marked "Coming soon"; nothing is faked. Internal integration notes stay out of the public site. No fal.ai imagery was generated: approved game art was enough, and no spend was made.

## What is real (built here and checked here)
| Area | State | How it was checked |
|---|---|---|
| Studio homepage, CALAMAMBA, MASTERWORKS, CITY 93 pages, MASTERWORKS educators page | Built as static HTML/CSS (`pages/` fragments, `tools/build_pages.mjs` writes `public/`) | Viewed in a browser at 375 px and 1280 px; no horizontal overflow, no broken images on the five public pages, the join page and the ident |
| Teacher portal (sign-in, resources, lessons, classroom sessions) | Real, server-rendered, runs locally with `npm start` | 17 automated tests (`npm test`) against a real HTTP server |
| Class codes and student join | Real, runs locally | Same tests |
| MOTHERDISC identity: symbol, wordmarks, lockups, mono variants, favicon, banners, attribution strips | Built as vector (`brand/svg`) with PNG exports | Viewed; fonts converted to outlines |
| Startup ident page `/brand/ident/` and synthesised sound | Built | Page viewed on a phone-width pane. **The audio was generated and level-checked (peak -3 dBFS) but never listened to by a person** |
| Shared brand package for the Game Directors | In `SmootisonGames-shared\MOTHERDISC-brand-package` | Files copied; directors have not read it yet |

### Teacher portal authorisation (what the tests prove)
- Teacher accounts exist only through a single-use, 7-day invitation made by the owner (`npm run invite -- teacher@school.example`). Passwords are 12+ characters, hashed with scrypt. No shared password exists.
- Every teacher page and action checks a server-side session; there is no client-side hiding. Cookies are HttpOnly and SameSite=Lax (add `SECURE_COOKIES=1` behind HTTPS). Session tokens are stored only as SHA-256 hashes. Sign-out and account disabling end the session on the server at once.
- All teacher forms need a per-session CSRF token; cross-origin posts are refused. Login is rate limited by address and by email.
- Lesson plans and activity scripts live outside `public/` and are not reachable as files (path-traversal attempts tested).
- A teacher can only see and control their own classroom sessions (other teachers get 404).
- **Class code**: 6 characters from a 28-symbol alphabet without vowels or look-alikes (same alphabet as the MASTERWORKS backend contract). Valid for at most 3 hours; the teacher can close joining, remove a device, or end the session, which kills the code and signs every student out. Sessions and answers are deleted 1 day after ending. Failed guesses are rate limited per address. Locked, unknown and ended codes all return the same error.
- A student joins with the code alone and receives a server-chosen nickname ("Cobalt Easel"). No name, email, Roblox username or typed text is collected. The student token opens only the student page; every teacher URL ignores it (tested). Students never receive teacher notes: the student view is built from a separate field of the activity.
- Teachers see answer tallies and which nicknames have answered, not who chose what.

## What is not real or not verified
- **Not deployed anywhere.** The portal is a local preview.
- **No Roblox link.** The MASTERWORKS game has no classroom mode (design only in `MASTERWORKS-src\docs\design`). The website-to-game contract (link codes, HMAC-signed game-server calls, command polling) is not implemented here. Live activities run in the browser instead.
- The data store is an in-memory object with an optional JSON file. It is fine for local use and tests, not for production.
- Not built: password reset and email (invitations are links the owner hands out), multi-factor sign-in, audit log, privacy notice and terms pages, sitemap, art explorer, news, support forms.
- No external privacy, security or legal review; the site makes no compliance claim (COPPA, FERPA, curriculum alignment). The ten lesson plans are the game team's DRAFTs and describe unbuilt features; the portal says so.
- Game facts on the pages come from each game repository (see `docs/FACTS.md`). Several are unverified by playtest and are worded that way.
- Captures are small development captures. No game has a public play link; each page says so.

## Genuine remaining dependencies
1. **Hosting** that runs Node 22+ with persistent storage, HTTPS and a secret store (or move to a managed database and auth provider).
2. **Domain and DNS.** Not purchased. Name, domain, handle and trademark clearance for MOTHERDISC is **not done**: two web searches found no existing studio of that name, which is not clearance. Local DNS lookups were blocked in this environment, so domain availability is unchecked.
3. **Auth provider decision.** The local scrypt/session code is real but a hosted deployment needs password reset, email delivery, MFA and breach monitoring: either build them or adopt a provider.
4. **Secret storage** for session/CSRF and, later, the game-server HMAC key.
5. **Roblox side** (before any classroom sync): HttpService allowed and allowlisted for the host; Open Cloud / Secrets availability for storing the shared key; rate and size limits; paid-random-items and private-server rules for classroom use; the MASTERWORKS Classroom mode itself. The contract flags each of these as unverified.
6. **Privacy/legal review** before any school use.
7. **Imagery**: sharper in-game captures for all three games; CITY 93 has no logo or key art; CALAMAMBA's marketing illustrations are AI-generated and are labelled "Illustration".
8. **Sound**: a person must audition the synthesised ident.

## Owner decisions needed (one batch)
1. Approve MOTHERDISC as the public name, and authorise a proper clearance check (trademark search, domains, Roblox group, social handles) before anything public. No purchases made.
2. Hosting and domain: who pays, and which provider.
3. Auth: build password reset/MFA ourselves, or use a provider?
4. Is Mother (the old woman mascot) the studio mascot, and may she be redrawn at higher resolution?
5. Does the ident play in each game? (MASTERWORKS has a standing "no intro" rule; CITY 93 wants the mark inside the world.)
6. May we upload the brand assets and audio to Roblox for the three games (owner step)?
7. First teacher accounts: who are the invited pilot teachers? (Standing rule: no school contact without you.)
8. Publish: nothing goes public until you say so.

## Run it
```
npm install            # only needed for brand tooling (sharp); the server has zero dependencies
npm test               # 17 tests
npm start              # http://127.0.0.1:4193
npm run invite -- teacher@school.example      # prints a single-use invitation link
node tools/build_pages.mjs                    # rebuild public/ pages from pages/
python tools/build_assets.py                  # re-import approved art from the game folders (read-only)
python tools/build_brand.py && node tools/render_brand.mjs && node tools/make_ident_sound.mjs
```
Layout: `public/` = public static files only. `server/` = app, portal logic, views. `server/content/` = teacher-only material (never served as files). `brand/` = identity source and exports. `docs/` = status, facts, requests.
