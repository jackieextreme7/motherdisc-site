# Lesson 9: Art Around the World

> **DRAFT: describes planned features; not usable until the listed activities exist.**
> Not curriculum-aligned and not accredited by anyone. No claim of alignment to any standard is made.

Suggested age range: 8-12 (a suggestion only; teachers decide).

## Depends on (all must exist before the lesson works)

- Classroom mode
- Round runner
- Match the Artist
- Museum Scavenger Hunt (country clues; needs `artists[].country`, which exists)
- A world map board prop in the Classroom Gallery (new)
- Journey Through Art History (45-minute version only)

## Duration variants

15, 30 and 45 minutes of running time (the clock starts when the teacher presses Start; joining takes 2-3 extra minutes before it).

## Learning objectives

- Link each artist to a country using the lesson facts.
- See that artists and museums are in many countries.
- Notice that styles travelled (the catalogue says Japanese prints inspired Mary Cassatt).

## Materials

- MASTERWORKS Classroom.
- A wall or printed world map.

## Preparation

- Create the session with lesson "Art Around the World".
- Check the countries and holding institutions below against the museum pages in Sources.

## Activity sequence (mapped to `../art-discovery-activities.md`)

Activities used: MATCH_ARTIST (4.3), SCAVENGER_HUNT (4.7), JOURNEY_HISTORY (4.10).

### 15 minutes

- 0-2 Join.
- 2-12 MATCH_ARTIST with a country card per round (6 rounds).
- 12-15 Pin each artist on the map board.

### 30 minutes

- 0-3 Join.
- 3-13 MATCH_ARTIST.
- 13-23 SCAVENGER_HUNT with clues such as "an artist from Japan".
- 23-30 Discussion.

### 45 minutes

- As 30 minutes, plus:
- 30-40 JOURNEY: sets 1 and 2.
- 40-45 Class map; close.

## Featured works (all `roblox.usableInGame = true` in `catalogue/artworks.json`)

| id | title | artist | date | held by |
|---|---|---|---|---|
| `hokusai-great-wave` | The Great Wave off Kanagawa | Katsushika Hokusai | c. 1830–33 | Art Institute of Chicago |
| `monet-japanese-footbridge` | The Japanese Footbridge | Claude Monet | 1899 | National Gallery of Art, Washington |
| `vangogh-starry-night` | The Starry Night | Vincent van Gogh | 1889 | Museum of Modern Art, New York |
| `klimt-adele-bloch-bauer-i` | Portrait of Adele Bloch-Bauer I | Gustav Klimt | 1907 | Neue Galerie, New York |
| `botticelli-idealised-lady` | Idealised Portrait of a Lady | Sandro Botticelli | c. 1480–85 | Städel Museum, Frankfurt |
| `cassatt-in-the-omnibus` | In the Omnibus | Mary Cassatt | 1890–91 | Art Institute of Chicago |
| `cassatt-the-letter` | The Letter | Mary Cassatt | 1890–91 | Art Institute of Chicago |

## Discussion questions

- Which countries are on our map? Which one would you like to visit?
- The catalogue says Cassatt was American and lived most of her life in France. Why might an artist move to another country?
- The catalogue says Japanese prints inspired her prints. How can ideas travel?

## Extension activities

- Find your own country on the map; are there artists from it?
- Choose a museum from the table and find it on a map.

## Accessibility notes

- Country cards use a name and an icon; the map board is labelled in text; tap-tap alternatives.

## Countries in the catalogue (`catalogue/artists.json`)

Botticelli: Italy. Hokusai: Japan. Monet: France. Degas: France. Seurat: France. Van Gogh: Netherlands. Klimt: Austria. Cassatt: United States (lived most of her life in France, per the catalogue).

Do not say a painting "belongs" to a country or museum beyond the catalogue `holdingInstitution`.

## Sources

- `catalogue/artworks.json` (observation prompts, dates, holding institutions). The production register says these facts were written from model knowledge and three lines are flagged for checking (`vangogh-arlesienne`, `degas-dance-class`, `hokusai-amida-falls`; none is used here). **Check each statement you teach against the museum page in that work's `source.page` field.**
- `catalogue/artists.json`, `movements.json`, `timeline.json`, `glossary.json` (same caveat).
- This plan cites no other source and makes no claim beyond those catalogue fields.
