# MOTHERDISC Interactive: brand guide (v1, 2026-12-13)

One page. If something here conflicts with a game's own art direction inside that game, the game wins; this guide governs the studio frame (website, attribution, startup, credits, community pages).

## Names
- **MOTHERDISC** is the public name. Always capitals in the wordmark; in running text write MOTHERDISC (not "MotherDisc", not "Mother Disc").
- **MOTHERDISC Interactive** is the full studio name. Use it in credits, legal lines and "about" text.
- Tagline: **Something wonderful is loading.** Use sparingly: ident, site header, social banners. Never as a game's own tagline.
- The old name stays out of public copy. It stays in technical identifiers (repo folders, place names, DataStores, Rojo, env vars); do not rename those.
- The 1994-2001 CD-ROM era is an aesthetic. Never state or imply that MOTHERDISC existed then. No founding year anywhere.

## Symbol and wordmarks
- **Symbol**: an engraved optical disc with a hub hole, circled by a tilted orbit ring that passes behind the disc and in front of it. Use alone where the name is already present (favicon, avatar, loading corner).
- **Wordmark**: MOTHERDISC set in Archivo Black, tight tracking, drawn as outlines (no font needed).
- **Secondary wordmark**: the wordmark over INTERACTIVE in IBM Plex Mono, letter-spaced to the exact width of the wordmark.
- **Lockups**: stacked (symbol over wordmark over INTERACTIVE) and horizontal. Stacked is the default; horizontal for wide, short spaces.
- Files: `brand/svg/*.svg` (master, vector), `brand/png/*.png` (transparent, 2000 px wide; symbols 1200 px). Variants: `color` (on ivory/light), `color-dark` (on carbon/dark), `black`, `white` (monochrome, for one-ink or busy backgrounds).
- Clear space: one cap-height of the wordmark on every side. Minimum width: wordmark 90 px, lockup 120 px, symbol 16 px. Below 48 px use the symbol alone.
- Do not: recolour outside the four variants, outline or add glow/bevels, stretch, rotate, put the colour variant on photography, redraw the ring, or place the symbol inside a circle or badge.

## Colour
| Name | Hex | Use |
|---|---|---|
| Carbon | `#191B24` | Dark ground, text on light, disc on light |
| Ivory | `#E7E6DE` | Light ground, text on dark, disc on dark |
| Cobalt | `#354CB0` | Orbit ring on light; accents on light |
| Cobalt Light | `#7F93EE` | Orbit ring and accents on dark |
| Silver | `#B9BFC8` | Secondary text on dark, rules |

Never pure black or pure white in the studio frame. Games keep their own palettes; do not tint a game's art with studio colours.

## Type
- **Archivo Black**: wordmark and big display headings in the studio frame.
- **Archivo** (variable): body text and UI.
- **IBM Plex Mono**: labels, catalogue numbers (`MDI-001`), captions, the tagline.
All three are SIL Open Font Licence; the site serves its own copies, nothing is loaded from third parties.

## Multimedia details (use lightly)
- Catalogue numbers: MDI-001 CALAMAMBA, MDI-002 MASTERWORKS, MDI-003 CITY 93.
- A blinking block cursor after the tagline; a ten-block loading bar.
- Mono, spaced, upper-case micro-labels.
- **Mother**, the studio mascot: the grinning old woman at the joystick, kept from the previous studio logo, cropped without lettering (`public/assets/brand/mother.png`, 12-frame strip `mother-strip.webp`). She is pixel art: scale in whole numbers, `image-rendering: pixelated`. She appears on the studio site and may appear in credits; she does not appear inside a game's play space unless that game's director chooses. Source art is only 341 px wide; a clean redraw is an open owner decision.

## Voice
Plain, dry, a little strange, sure of itself. Short sentences. No hype words, no "epic", no exclamation marks. Say what a thing is, then one odd true detail. For parents and teachers: say what the game contains and what we do not know yet. Never claim a rating, a review, a release or a test that has not happened.

## Startup ident (concept, 5 s, always skippable)
Black. A thin scan line crosses the screen while `READING DISC` blinks. The disc spins in from -110 degrees and settles. MOTHERDISC wipes in left to right in steps, INTERACTIVE with it. The tagline types out under a ten-block loading bar that fills. Hold, then cut.
Sound (`brand/audio/motherdisc-ident.*`, synthesised from scratch, no samples): disc spin-up noise sweep, one high ping as the laser locks, three rising bells (G4, D5, B5), then a soft Cmaj7#11 chord. 5.2 s, peak -3 dBFS.
Rules: skippable at once; never longer than 5 s; once per session, never on every respawn or teleport; silent in classroom contexts; honour reduced-motion settings (show the settled frame). Web version: `/brand/ident/`.
The audio has been synthesised and measured but not yet listened to by a person. Someone must audition it before it ships.

## Files
`brand/svg`, `brand/png`: logos. `brand/audio`: ident sound (wav, mp3, ogg). `public/favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `icon-512.png`. Social: `social-og-1200x630`, `social-banner-1500x500`, `social-avatar-1000`. Attribution: `attribution-a-game-by-light|dark`. Regenerate everything with `python tools/build_brand.py && node tools/render_brand.mjs` (needs `pip install fonttools` and `npm install`).
