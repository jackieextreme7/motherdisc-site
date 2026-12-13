# Smootison Games site - status (2026-12-13)
Built: static HTML/CSS scaffold (home, MASTERWORKS page, MASTERWORKS parent guide, public Educator page). Real in-game captures only.
Not built / blocked (do not describe as available):
- CITY 93 and CALAMAMBA pages + parent guides: need accurate content from those teams (this work did not touch their projects).
- Educator portal, authentication, classroom backend, Roblox<->website link: NOT implemented. Needs owner decisions: hosting + domain,
  auth provider, secret storage, and a review of Roblox OAuth/Open Cloud/HttpService/private-server rules before any build.
- Privacy/Terms pages, news/CMS, support forms, sitemap, art explorer: not started.
- Nothing is deployed. No spend incurred.
## Proposed integration contract (design only, unverified)
Educator signs in on site (invite-approved) -> requests single-use link code (10 min) -> enters code in-game -> game SERVER posts
{code, server-observed UserId} to backend over HTTPS (server-only secret) -> backend binds UserId to educator -> session codes (separate,
participation-only) authorise students. Commands: game server polls backend; clients never talk to the backend. Game must stay fully playable
if backend is down. Open question: HttpService allowlist/limits in live servers must be verified in Studio+live before relying on this.
