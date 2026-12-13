# MOTHERDISC: integration notes for the three Game Directors

Do this inside your normal development cycle. Nothing here is urgent and none of it should interrupt gameplay work. Nobody edits your repository but you.

**Rules that do not change**
- Do not rename your repo folder, place/universe names or ids, DataStores, Rojo mappings, remotes, API endpoints, env vars. The studio is now MOTHERDISC Interactive in public-facing text only.
- Uploading images or audio to Roblox is the owner's step (Creator Hub). Prepare the files; ask the owner to upload; use the resulting asset ids in your own code.
- Do not invent a founding date or a 1990s history for the studio.

**Package**: `C:\Users\Aarons\Documents\SmootisonGames-shared\MOTHERDISC-brand-package\` (copy of `brand/` and the site's favicon set). Read `BRAND_GUIDE.md` first (one page).

## What to integrate, where
| Place | What | Which file |
|---|---|---|
| Startup / pre-game | Optional skippable ident, max 5 s, once per session (see guide). Owner decides whether it plays at all; your studio rules about intros take precedence. | concept in guide; `motherdisc-ident.mp3/ogg` |
| Loading screen | Small corner mark, symbol + wordmark, monochrome | `motherdisc-horizontal-*` or `symbol-white` |
| Main menu / title | One line at the foot: "A MOTHERDISC Interactive game" | `attribution-a-game-by-light` or `-dark` |
| Credits | Studio logo (stacked lockup) first; tagline optional | `motherdisc-lockup-*` |
| Pause / settings | Text "MOTHERDISC Interactive" in your UI font is enough | none |
| Store page, thumbnails, icons | Small symbol or "A MOTHERDISC game" strip in a corner. Do not cover game art | `symbol-*`, attribution strips |
| Community / group page | Banner and avatar | `social-banner-1500x500`, `social-avatar-1000` |

## Per game
- **CALAMAMBA**: use `color` variants on paper-coloured grounds, `black` on one-ink print pieces. Keep your own jingle decision with the owner; the existing studio jingle in `STUDIO_LOGO` is the owner's and is not replaced by this package.
- **MASTERWORKS**: use `color` on cream/paper. Classroom mode: no ident, no sound, attribution line only on the lobby/credits screen. You have an owner rule that the intro was removed permanently: respect it and ask the owner before adding any ident.
- **CITY 93**: use the monochrome `white` variants only, and sparingly. The studio mark must stay inside "the world": if a mark appears, it belongs on an in-world object or the very first/last frame, not over the player's HUD. Ask the owner whether the ident should play at all.

## Check before you ship
- Contrast: use `white` on dark, `black` on light, `color*` only on the two ground colours named in the guide.
- Minimum sizes in the guide.
- Reduced-motion/accessibility settings turn the ident into a still frame or skip it.

## Questions
Write them in `docs/REQUESTS.md` in the website repo (`C:\Users\Aarons\Documents\SmootisonGames-site`).
