# Lesson 1: Art Detectives

> **DRAFT: describes planned features; not usable until the listed activities exist.**
> Not curriculum-aligned and not accredited by anyone. No claim of alignment to any standard is made.

Suggested age range: 7-11 (a suggestion only; teachers decide).

## Depends on (all must exist before the lesson works)

- Classroom mode (all of `classroom-mode.md`)
- Classroom backend (or the local mock) for join codes
- Round runner and result event
- Find the Detail with `details[]` rects for the featured works
- Art Detectives with crop regions
- Classroom Gallery room
- Teacher Panel

## Duration variants

15, 30 and 45 minutes of running time (the clock starts when the teacher presses Start; joining takes 2-3 extra minutes before it).

## Learning objectives

- Look closely and describe what you see in a painting.
- Use a clue from a painting to decide between several paintings.
- Share a detail you noticed with the class.

## Materials

- Student devices running MASTERWORKS Classroom (no account, no purchase).
- Optional: a printed "detective notebook" page (a box to draw the detail you liked best).
- Teacher: the website dashboard or the in-game Teacher Panel.

## Preparation

- Create a session on the website: lesson "Art Detectives", duration, capacity, accessibility flags (reduced motion, large text, no audio).
- Check the work list below shows no "unavailable" flags.
- Walk through one round yourself first (3 minutes).

## Activity sequence (mapped to `../art-discovery-activities.md`)

Activities used: FIND_DETAIL (4.2), ART_DETECTIVES (4.1).

### 15 minutes

- 0-2 Join and welcome (Smudge, one line).
- 2-8 FIND_DETAIL: `vangogh-irises`, `monet-magpie`, `monet-cliff-walk` (3 rounds).
- 8-13 ART_DETECTIVES: 3 rounds using `vangogh-starry-night`, `monet-water-lilies`, `hokusai-great-wave`.
- 13-15 Discussion: spotlight one painting.

### 30 minutes

- 0-3 Join.
- 3-11 FIND_DETAIL: 5 rounds (adds `degas-dance-foyer`, `hokusai-ejiri`).
- 11-22 ART_DETECTIVES: 5 rounds (adds `seurat-grande-jatte`, `degas-dance-foyer`).
- 22-27 Free look in the gallery; each student finds a favourite detail.
- 27-30 Discussion and close.

### 45 minutes

- As 30 minutes, plus:
- 30-40 Pairs: one student describes a detail aloud without pointing, the partner finds it in the game.
- 40-45 Class share and close.

## Featured works (all `roblox.usableInGame = true` in `catalogue/artworks.json`)

| id | title | artist | date | held by |
|---|---|---|---|---|
| `vangogh-irises` | Irises | Vincent van Gogh | 1889 | J. Paul Getty Museum, Los Angeles |
| `monet-magpie` | The Magpie | Claude Monet | 1868–69 | Musée d'Orsay, Paris |
| `monet-cliff-walk` | Cliff Walk at Pourville | Claude Monet | 1882 | Art Institute of Chicago |
| `degas-dance-foyer` | The Dance Foyer at the Opera | Edgar Degas | 1872 | Musée d'Orsay, Paris |
| `hokusai-ejiri` | Ejiri in Suruga Province | Katsushika Hokusai | c. 1830–33 | Art Institute of Chicago |
| `vangogh-starry-night` | The Starry Night | Vincent van Gogh | 1889 | Museum of Modern Art, New York |
| `monet-water-lilies` | Water Lilies | Claude Monet | 1906 | Art Institute of Chicago |
| `hokusai-great-wave` | The Great Wave off Kanagawa | Katsushika Hokusai | c. 1830–33 | Art Institute of Chicago |
| `seurat-grande-jatte` | A Sunday on La Grande Jatte | Georges Seurat | 1884–86 | Art Institute of Chicago |

## Discussion questions

- What is the smallest thing you found? How did you find it?
- What clue helped most? What did you almost miss?
- If you were the painter, what would you hide in the picture?
- Did anyone notice something different from the game's answer? (There are many things worth noticing.)

## Extension activities

- Draw your own "find the detail" picture for a friend.
- Write a one-sentence clue for a painting you like; swap with a partner.
- Visit a museum website from Sources and look for one more detail.

## Accessibility notes

- Every highlight is a ring plus a shape, never colour only; "Show me" is always available; reduced motion on request.
- Students with low vision: large-text mode and the "Describe it" button (needs authored `altText`).
- No timers; nobody is faster or slower.

## Sources

- `catalogue/artworks.json` (observation prompts, dates, holding institutions). The production register says these facts were written from model knowledge and three lines are flagged for checking (`vangogh-arlesienne`, `degas-dance-class`, `hokusai-amida-falls`; none is used here). **Check each statement you teach against the museum page in that work's `source.page` field.**
- `catalogue/artists.json`, `movements.json`, `timeline.json`, `glossary.json` (same caveat).
- This plan cites no other source and makes no claim beyond those catalogue fields.
