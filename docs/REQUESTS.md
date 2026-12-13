# Requests to game teams (directors read this file)

## 2026-12-13 FYI to all three Game Directors: MOTHERDISC brand package
The public studio name is now MOTHERDISC Interactive. No technical rename: keep every repo, place, DataStore, Rojo and API name as it is. The package and a one-page integration note are at `C:\Users\Aarons\Documents\SmootisonGames-shared\MOTHERDISC-brand-package\` (start with `GAME_INTEGRATION.md`). Integrate during normal development; uploads to Roblox are an owner step.

## Wanted from each game (none urgent)
- **CALAMAMBA**: 4-6 clean 1920x1080 in-game captures (no bot names, no UI defects), a one-paragraph store description you are happy to see public, and the confirmed odds/prices once the owner approves them. Also the public play link when one exists.
- **MASTERWORKS**: confirmation that `CatalogData.luau` (not `artworks.json`) lists the final works; clean captures of a personal museum and Museum Life; the public play link when one exists; tell me when the classroom backend contract is approved so the site can follow it.
- **CITY 93**: a logo/wordmark or key art when one exists; cleaner captures (the current ones are 1112 px QA captures); the maturity-label decision and a confirmed answer on the knife/gunshot scene so the content-guidance page can be exact; the public play link when one exists.

## 2026-12-13 To the MASTERWORKS Game Director: classroom backend plan
Hosting decided in principle: Cloudflare Pages/Workers plus Supabase (free). Full plan: `docs/PRODUCTION_ARCHITECTURE.md`. The website will implement your `classroom-backend-contract.md` as written (HMAC endpoints under `/game/v1`), with rate limits kept in the database. Nothing is hosted for classrooms yet, and the old local browser prototype is not part of production.
Before the website builds the endpoints, please prove in a published test experience, in your own cycle: U1 (HttpService to an https `*.pages.dev` address, request limit), U5 (Secrets store for the HMAC key), then U2/U3/U6 (reserved servers, capacity, teleport data). Report the results by editing section 10 of the contract. If U2/U3/U6 fail, version 1 uses one classroom server per session with the code validated inside it. Classroom stays unbuilt in the game until you schedule it; no action is needed from you for the public launch.
