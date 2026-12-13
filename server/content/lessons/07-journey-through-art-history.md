# Lesson 7: Journey Through Art History

> **DRAFT: describes planned features; not usable until the listed activities exist.**
> Not curriculum-aligned and not accredited by anyone. No claim of alignment to any standard is made.

Suggested age range: 9-12 (a suggestion only; teachers decide).

## Depends on (all must exist before the lesson works)

- Classroom mode
- Round runner
- Journey Through Art History
- `yearStart`/`yearEnd` catalogue fields
- Compare the Movements
- `timeline.json` events filtered to usable works

## Duration variants

15, 30 and 45 minutes of running time (the clock starts when the teacher presses Start; joining takes 2-3 extra minutes before it).

## Learning objectives

- Put paintings in order from older to newer.
- Connect paintings to a few events from the catalogue timeline.
- Notice that styles change over time.

## Materials

- MASTERWORKS Classroom.
- Optional: a long paper strip for a class timeline.

## Preparation

- Create the session with lesson "Journey Through Art History".
- Dates shown to students are the catalogue `date` strings; several are ranges ("c. 1830-33"). Check them against the museum pages in Sources.

## Activity sequence (mapped to `../art-discovery-activities.md`)

Activities used: JOURNEY_HISTORY (4.10), COMPARE_MOVEMENTS (4.9).

### 15 minutes

- 0-2 Join.
- 2-12 JOURNEY: 3 sets (sets 1, 2 and 3 in `art-discovery-activities.md` 4.10).
- 12-15 Discussion.

### 30 minutes

- 0-3 Join.
- 3-15 JOURNEY: 4 sets.
- 15-27 COMPARE_MOVEMENTS: `monet-impression-sunrise` / `seurat-grande-jatte` and `hokusai-great-wave` / `vangogh-starry-night`.
- 27-30 Close.

### 45 minutes

- As 30 minutes, plus:
- 30-40 JOURNEY: sets 5 and 6.
- 40-45 Class paper timeline; close.

## Featured works (all `roblox.usableInGame = true` in `catalogue/artworks.json`)

| id | title | artist | date | held by |
|---|---|---|---|---|
| `botticelli-giuliano-medici` | Giuliano de' Medici | Sandro Botticelli | c. 1478–80 | National Gallery of Art, Washington |
| `hokusai-great-wave` | The Great Wave off Kanagawa | Katsushika Hokusai | c. 1830–33 | Art Institute of Chicago |
| `vangogh-starry-night` | The Starry Night | Vincent van Gogh | 1889 | Museum of Modern Art, New York |
| `monet-impression-sunrise` | Impression, Sunrise | Claude Monet | 1872 | Musée Marmottan Monet, Paris |
| `seurat-grande-jatte` | A Sunday on La Grande Jatte | Georges Seurat | 1884–86 | Art Institute of Chicago |
| `klimt-adele-bloch-bauer-i` | Portrait of Adele Bloch-Bauer I | Gustav Klimt | 1907 | Neue Galerie, New York |
| `klimt-tree-of-life` | The Tree of Life (Stoclet Frieze) | Gustav Klimt | 1910–11 | MAK – Museum of Applied Arts, Vienna |
| `botticelli-man-with-medal` | Portrait of a Man with a Medal | Sandro Botticelli | c. 1474 | Uffizi Galleries, Florence |
| `vangogh-potato-eaters` | The Potato Eaters | Vincent van Gogh | 1885 | Van Gogh Museum, Amsterdam |
| `monet-water-lilies` | Water Lilies | Claude Monet | 1906 | Art Institute of Chicago |

## Discussion questions

- Which painting is oldest in your set? How can you tell?
- Which painting surprised you by its date?
- What would you add to the timeline from your own life?

## Extension activities

- Make a family timeline of five events on paper.
- Choose a painting and write one sentence about the world when it was painted, using only the lesson timeline.

## Accessibility notes

- Arrow-key reordering; each card announces its position; era posts use icons and text; no timers.

## Timeline entries available (`catalogue/timeline.json`; verify before teaching)

1455 the first printed books (Germany); 1826 the first photograph (France); 1874 the first Impressionist exhibition (Paris); 1876 the telephone; 1889 the Eiffel Tower opens (Paris); 1903 the Wright brothers fly the first aeroplane. The catalogue also lists births of artists and a few works; entries pointing to works with no usable image (for example `botticelli-trials-moses`) must be left out.

## Sources

- `catalogue/artworks.json` (observation prompts, dates, holding institutions). The production register says these facts were written from model knowledge and three lines are flagged for checking (`vangogh-arlesienne`, `degas-dance-class`, `hokusai-amida-falls`; none is used here). **Check each statement you teach against the museum page in that work's `source.page` field.**
- `catalogue/artists.json`, `movements.json`, `timeline.json`, `glossary.json` (same caveat).
- This plan cites no other source and makes no claim beyond those catalogue fields.
