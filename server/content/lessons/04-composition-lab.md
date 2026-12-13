# Lesson 4: Composition Lab

> **DRAFT: describes planned features; not usable until the listed activities exist.**
> Not curriculum-aligned and not accredited by anyone. No claim of alignment to any standard is made.

Suggested age range: 9-12 (a suggestion only; teachers decide).

## Depends on (all must exist before the lesson works)

- Classroom mode
- Round runner
- Composition Lab (overlay drawing UI)
- `compositionNotes[]` catalogue field
- Find the Detail with `details[]`

## Duration variants

15, 30 and 45 minutes of running time (the clock starts when the teacher presses Start; joining takes 2-3 extra minutes before it).

## Learning objectives

- See that a painting has lines, shapes and layers that guide where we look.
- Mark a triangle, a line or a circle on a painting and explain why.
- Compare your marks with a classmate's.

## Materials

- MASTERWORKS Classroom.
- Optional: tracing paper or a printed outline.

## Preparation

- Create the session with lesson "Composition Lab".
- Try the Lens tray yourself on `hokusai-kajikazawa` first.

## Activity sequence (mapped to `../art-discovery-activities.md`)

Activities used: COMPOSITION_LAB (4.5), FIND_DETAIL (4.2).

### 15 minutes

- 0-2 Join.
- 2-12 COMPOSITION_LAB on `hokusai-kajikazawa` and `hokusai-great-wave` (2 rounds).
- 12-15 Discussion: show two classmates' overlays (anonymous).

### 30 minutes

- 0-3 Join.
- 3-8 FIND_DETAIL warm-up on `monet-cliff-walk`.
- 8-26 COMPOSITION_LAB: 4 rounds (adds `klimt-avenue-schloss-kammer`, `cassatt-boating-party`).
- 26-30 Discussion.

### 45 minutes

- As 30 minutes, plus:
- 30-40 COMPOSITION_LAB `hokusai-hanging-cloud-bridge` and a free choice.
- 40-45 Class overlay gallery; close.

## Featured works (all `roblox.usableInGame = true` in `catalogue/artworks.json`)

| id | title | artist | date | held by |
|---|---|---|---|---|
| `hokusai-kajikazawa` | Kajikazawa in Kai Province | Katsushika Hokusai | c. 1830–33 | Art Institute of Chicago |
| `klimt-avenue-schloss-kammer` | Avenue in Schloss Kammer Park | Gustav Klimt | 1912 | Österreichische Galerie Belvedere, Vienna |
| `cassatt-boating-party` | The Boating Party | Mary Cassatt | 1893–94 | National Gallery of Art, Washington |
| `hokusai-hanging-cloud-bridge` | The Hanging-Cloud Bridge | Katsushika Hokusai | c. 1833–34 | Art Institute of Chicago |
| `hokusai-great-wave` | The Great Wave off Kanagawa | Katsushika Hokusai | c. 1830–33 | Art Institute of Chicago |
| `monet-cliff-walk` | Cliff Walk at Pourville | Claude Monet | 1882 | Art Institute of Chicago |

## Discussion questions

- Where did your eyes go first? Where did they go next?
- What shape did you find? Did anyone find another?
- How does the big wave in `hokusai-great-wave` change how big Mount Fuji feels? (Catalogue line: "The giant wave makes distant Mount Fuji seem tiny.")

## Extension activities

- Draw a very simple landscape with a triangle in it.
- Take a photo of something at home or school and mark its main lines (with permission).

## Accessibility notes

- Overlay patterns, not colours; tap-two-points alternative to drawing; thick strokes by default.

## Sources

- `catalogue/artworks.json` (observation prompts, dates, holding institutions). The production register says these facts were written from model knowledge and three lines are flagged for checking (`vangogh-arlesienne`, `degas-dance-class`, `hokusai-amida-falls`; none is used here). **Check each statement you teach against the museum page in that work's `source.page` field.**
- `catalogue/artists.json`, `movements.json`, `timeline.json`, `glossary.json` (same caveat).
- This plan cites no other source and makes no claim beyond those catalogue fields.
