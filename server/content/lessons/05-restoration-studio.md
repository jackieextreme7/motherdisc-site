# Lesson 5: The Restoration Studio

> **DRAFT: describes planned features; not usable until the listed activities exist.**
> Not curriculum-aligned and not accredited by anyone. No claim of alignment to any standard is made.

Suggested age range: 7-12 (a suggestion only; teachers decide).

## Depends on (all must exist before the lesson works)

- Classroom mode
- Restoration redesign (`restoration.md`), at least stages 1, 2, 5 and 6
- `details[]` glints
- `palette[]` for stage 3
- Painting Reconstruction piece engine for stage 4 (45-minute version)

## Duration variants

15, 30 and 45 minutes of running time (the clock starts when the teacher presses Start; joining takes 2-3 extra minutes before it).

## Learning objectives

- Look carefully at a painting before touching anything.
- Explain in simple words that conservators care for paintings so people can keep enjoying them.
- Compare a Study Copy with the finished painting.

## Materials

- MASTERWORKS Classroom.
- A teacher-prepared one-paragraph note about what conservators do. Use only statements you can support (for example that conservators clean paintings and repair damage). The game makes no claim about how a specific painting was treated.

## Preparation

- Create the session with lesson "The Restoration Studio".
- Remind students: the game uses a Study Copy; nothing is ever damaged.

## Activity sequence (mapped to `../art-discovery-activities.md`)

Activities used: RESTORATION (see `../restoration.md`).

### 15 minutes

- 0-2 Join.
- 2-12 RESTORATION on `hokusai-red-fuji`: Inspect, Clean, Reveal, Compare.
- 12-15 Discussion.

### 30 minutes

- 0-3 Join.
- 3-13 RESTORATION on `hokusai-red-fuji`.
- 13-25 RESTORATION on `monet-japanese-footbridge` including Colour-match.
- 25-30 Discussion.

### 45 minutes

- As 30 minutes, plus:
- 30-40 RESTORATION on `vangogh-irises` or `klimt-poppy-field` with Reconstruct.
- 40-45 Class compare gallery; close.

## Featured works (all `roblox.usableInGame = true` in `catalogue/artworks.json`)

| id | title | artist | date | held by |
|---|---|---|---|---|
| `hokusai-red-fuji` | Fine Wind, Clear Morning (Red Fuji) | Katsushika Hokusai | c. 1830–33 | Art Institute of Chicago |
| `monet-japanese-footbridge` | The Japanese Footbridge | Claude Monet | 1899 | National Gallery of Art, Washington |
| `vangogh-irises` | Irises | Vincent van Gogh | 1889 | J. Paul Getty Museum, Los Angeles |
| `klimt-poppy-field` | Poppy Field | Gustav Klimt | 1907 | Österreichische Galerie Belvedere, Vienna |

## Discussion questions

- What did you notice during Inspect that you almost missed?
- How did the painting change when the lamp swept across it?
- Why might people look after old paintings carefully?

## Extension activities

- Draw a "dusty" picture and clean it with an eraser (offline).
- Write one sentence about your favourite detail.

## Accessibility notes

- See `restoration.md` section 8: auto-clean option, tile mode, no colour-only cues, reduced motion.
- Every stage is completable without sound.

## Sources

- `catalogue/artworks.json` (observation prompts, dates, holding institutions). The production register says these facts were written from model knowledge and three lines are flagged for checking (`vangogh-arlesienne`, `degas-dance-class`, `hokusai-amida-falls`; none is used here). **Check each statement you teach against the museum page in that work's `source.page` field.**
- `catalogue/artists.json`, `movements.json`, `timeline.json`, `glossary.json` (same caveat).
- This plan cites no other source and makes no claim beyond those catalogue fields.
