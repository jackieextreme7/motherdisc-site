# Lesson 6: Curate Your Own Museum

> **DRAFT: describes planned features; not usable until the listed activities exist.**
> Not curriculum-aligned and not accredited by anyone. No claim of alignment to any standard is made.

Suggested age range: 8-12 (a suggestion only; teachers decide).

## Depends on (all must exist before the lesson works)

- Classroom mode
- Round runner
- Curate an Exhibition with Gallery Walk
- `subjectTags[]`
- `catalogue/lesson_sets.json`
- Classroom-safe chip vocabulary (titles and reasons)

## Duration variants

15, 30 and 45 minutes of running time (the clock starts when the teacher presses Start; joining takes 2-3 extra minutes before it).

## Learning objectives

- Choose paintings that belong together and say why.
- Give an exhibition a title.
- Look kindly at other people's choices.

## Materials

- MASTERWORKS Classroom.
- Optional: paper for planning.

## Preparation

- Create the session with lesson "Curate Your Own Museum" and pick a theme (below).
- Explain that there is no best exhibition; everyone chooses differently.

## Activity sequence (mapped to `../art-discovery-activities.md`)

Activities used: CURATE_EXHIBITION (4.8), MATCH_ARTIST (4.3) warm-up.

### 15 minutes

- 0-2 Join.
- 2-4 MATCH_ARTIST warm-up (2 rounds).
- 4-12 CURATE_EXHIBITION: theme "Water and waves" (4 frames from 6 works).
- 12-15 Gallery Walk.

### 30 minutes

- 0-3 Join.
- 3-18 CURATE_EXHIBITION on a theme of the teacher's choice (6 frames).
- 18-27 Gallery Walk with Appreciation stars (unranked).
- 27-30 Discussion.

### 45 minutes

- As 30 minutes, then:
- 30-40 A second exhibition with a different theme ("Gardens").
- 40-45 Compare two exhibitions; close.

## Featured works (all `roblox.usableInGame = true` in `catalogue/artworks.json`)

| id | title | artist | date | held by |
|---|---|---|---|---|
| `hokusai-great-wave` | The Great Wave off Kanagawa | Katsushika Hokusai | c. 1830–33 | Art Institute of Chicago |
| `monet-water-lilies` | Water Lilies | Claude Monet | 1906 | Art Institute of Chicago |
| `hokusai-choshi` | Fishing Boats at Choshi | Katsushika Hokusai | c. 1833–34 | Art Institute of Chicago |
| `seurat-port-en-bessin` | Port-en-Bessin, Entrance to the Harbor | Georges Seurat | 1888 | Museum of Modern Art, New York |
| `vangogh-starry-night-rhone` | Starry Night Over the Rhône | Vincent van Gogh | 1888 | Musée d'Orsay, Paris |
| `cassatt-summertime` | Summertime | Mary Cassatt | 1894 | Terra Foundation for American Art, Chicago |
| `monet-japanese-footbridge` | The Japanese Footbridge | Claude Monet | 1899 | National Gallery of Art, Washington |
| `klimt-farm-garden-sunflowers` | Farm Garden with Sunflowers | Gustav Klimt | 1907 | Österreichische Galerie Belvedere, Vienna |
| `monet-garden-sainte-adresse` | Garden at Sainte-Adresse | Claude Monet | 1867 | The Metropolitan Museum of Art, New York |
| `cassatt-lydia-crocheting` | Lydia Crocheting in the Garden at Marly | Mary Cassatt | 1880 | The Metropolitan Museum of Art, New York |
| `vangogh-irises` | Irises | Vincent van Gogh | 1889 | J. Paul Getty Museum, Los Angeles |
| `hokusai-kirifuri-waterfall` | Kirifuri Waterfall | Katsushika Hokusai | c. 1832 | The Metropolitan Museum of Art, New York |
| `vangogh-la-berceuse` | La Berceuse (Madame Roulin) | Vincent van Gogh | 1889 | Art Institute of Chicago |

## Discussion questions

- Why did you put these paintings next to each other?
- What would you change if you started again?
- What did a classmate's exhibition teach you?

## Extension activities

- Write one sentence about each painting, as a museum label (on paper).
- Design a poster for your exhibition on paper.

## Accessibility notes

- Tap-tap placement; numbered frames; stars with text labels; no ranking or leaderboard.

## Sources

- `catalogue/artworks.json` (observation prompts, dates, holding institutions). The production register says these facts were written from model knowledge and three lines are flagged for checking (`vangogh-arlesienne`, `degas-dance-class`, `hokusai-amida-falls`; none is used here). **Check each statement you teach against the museum page in that work's `source.page` field.**
- `catalogue/artists.json`, `movements.json`, `timeline.json`, `glossary.json` (same caveat).
- This plan cites no other source and makes no claim beyond those catalogue fields.
