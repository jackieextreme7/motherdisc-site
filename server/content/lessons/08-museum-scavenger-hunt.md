# Lesson 8: The Museum Scavenger Hunt

> **DRAFT: describes planned features; not usable until the listed activities exist.**
> Not curriculum-aligned and not accredited by anyone. No claim of alignment to any standard is made.

Suggested age range: 6-10 (a suggestion only; teachers decide).

## Depends on (all must exist before the lesson works)

- Classroom mode
- Classroom Gallery room with the candidate paintings hung and tagged `MWCanvas` with `WorkId`
- Museum Scavenger Hunt
- `subjectTags[]`
- Seated mode for players who cannot walk

## Duration variants

15, 30 and 45 minutes of running time (the clock starts when the teacher presses Start; joining takes 2-3 extra minutes before it).

## Learning objectives

- Look at many paintings and choose ones that match a clue.
- Say why a painting fits a clue.
- Notice that one painting can answer more than one clue.

## Materials

- MASTERWORKS Classroom.
- Optional: a printed hunt card for note-taking.

## Preparation

- Create the session with lesson "The Museum Scavenger Hunt".
- Check the Classroom Gallery has all candidate works hung.

## Activity sequence (mapped to `../art-discovery-activities.md`)

Activities used: SCAVENGER_HUNT (4.7), FIND_DETAIL (4.2).

### 15 minutes

- 0-2 Join.
- 2-12 SCAVENGER_HUNT: 3 clue cards (boat, bridge, bird).
- 12-15 Share: each student shows one find (spotlight).

### 30 minutes

- 0-3 Join.
- 3-20 SCAVENGER_HUNT: 6 clue cards.
- 20-27 FIND_DETAIL in a painting you found.
- 27-30 Discussion.

### 45 minutes

- As 30 minutes, plus:
- 30-40 Make a clue for a classmate (icon chips; no free text).
- 40-45 Swap and solve; close.

## Featured works (all `roblox.usableInGame = true` in `catalogue/artworks.json`)

| id | title | artist | date | held by |
|---|---|---|---|---|
| `cassatt-boating-party` | The Boating Party | Mary Cassatt | 1893–94 | National Gallery of Art, Washington |
| `cassatt-summertime` | Summertime | Mary Cassatt | 1894 | Terra Foundation for American Art, Chicago |
| `hokusai-choshi` | Fishing Boats at Choshi | Katsushika Hokusai | c. 1833–34 | Art Institute of Chicago |
| `hokusai-whaling` | Whaling off the Goto Islands | Katsushika Hokusai | c. 1831–33 | Art Institute of Chicago |
| `monet-japanese-footbridge` | The Japanese Footbridge | Claude Monet | 1899 | National Gallery of Art, Washington |
| `hokusai-hanging-cloud-bridge` | The Hanging-Cloud Bridge | Katsushika Hokusai | c. 1833–34 | Art Institute of Chicago |
| `hokusai-togetsu-bridge` | Togetsu Bridge at Arashiyama | Katsushika Hokusai | c. 1833–34 | Art Institute of Chicago |
| `vangogh-starry-night` | The Starry Night | Vincent van Gogh | 1889 | Museum of Modern Art, New York |
| `vangogh-cafe-terrace` | Café Terrace at Night | Vincent van Gogh | 1888 | Kröller-Müller Museum, Otterlo |
| `vangogh-starry-night-rhone` | Starry Night Over the Rhône | Vincent van Gogh | 1888 | Musée d'Orsay, Paris |
| `monet-magpie` | The Magpie | Claude Monet | 1868–69 | Musée d'Orsay, Paris |
| `hokusai-bullfinch` | Bullfinch and Weeping Cherry | Katsushika Hokusai | c. 1834 | Art Institute of Chicago |
| `hokusai-cranes` | Cranes on a Snow-Covered Pine | Katsushika Hokusai | c. 1834 | Art Institute of Chicago |
| `vangogh-wheatfield-crows` | Wheatfield with Crows | Vincent van Gogh | 1890 | Van Gogh Museum, Amsterdam |
| `vangogh-irises` | Irises | Vincent van Gogh | 1889 | J. Paul Getty Museum, Los Angeles |
| `vangogh-sunflowers` | Sunflowers | Vincent van Gogh | 1888 | National Gallery, London |
| `klimt-farm-garden-sunflowers` | Farm Garden with Sunflowers | Gustav Klimt | 1907 | Österreichische Galerie Belvedere, Vienna |
| `hokusai-chrysanthemum` | Chrysanthemum and Horsefly | Katsushika Hokusai | c. 1831–33 | Art Institute of Chicago |
| `vangogh-almond-blossom` | Almond Blossom | Vincent van Gogh | 1890 | Van Gogh Museum, Amsterdam |
| `monet-woman-parasol` | Woman with a Parasol | Claude Monet | 1875 | National Gallery of Art, Washington |
| `monet-cliff-walk` | Cliff Walk at Pourville | Claude Monet | 1882 | Art Institute of Chicago |
| `seurat-seated-woman-parasol` | Seated Woman with a Parasol | Georges Seurat | 1884–85 | Art Institute of Chicago |

## Discussion questions

- Which clue was hardest? Which painting answered it?
- Did any painting fit two clues?
- What clue would you make?

## Extension activities

- Create a paper scavenger hunt for your classroom.
- Choose a favourite from the hunt and describe it in three words.

## Accessibility notes

- Seated mode (room-view picker); arrow and distance text; outlines are shapes plus colour; hunt list always visible.

## Sources

- `catalogue/artworks.json` (observation prompts, dates, holding institutions). The production register says these facts were written from model knowledge and three lines are flagged for checking (`vangogh-arlesienne`, `degas-dance-class`, `hokusai-amida-falls`; none is used here). **Check each statement you teach against the museum page in that work's `source.page` field.**
- `catalogue/artists.json`, `movements.json`, `timeline.json`, `glossary.json` (same caveat).
- This plan cites no other source and makes no claim beyond those catalogue fields.
