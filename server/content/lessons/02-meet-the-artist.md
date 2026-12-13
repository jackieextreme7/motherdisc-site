# Lesson 2: Meet the Artist

> **DRAFT: describes planned features; not usable until the listed activities exist.**
> Not curriculum-aligned and not accredited by anyone. No claim of alignment to any standard is made.

Suggested age range: 8-12 (a suggestion only; teachers decide).

## Depends on (all must exist before the lesson works)

- Classroom mode
- Round runner
- Match the Artist
- Artist emblems (portraits are not uploaded yet: register defect D7)
- Find the Detail for 3 works
- Compare the Movements (45-minute version only)

## Duration variants

15, 30 and 45 minutes of running time (the clock starts when the teacher presses Start; joining takes 2-3 extra minutes before it).

## Learning objectives

- Recognise the look of several artists by brushwork, subject or colour.
- Say one fact about an artist, with the source in the lesson.
- Notice that artists from different countries and times made very different pictures.

## Materials

- MASTERWORKS Classroom on student devices.
- Optional: printed artist cards (from the website educator resources, once they exist).

## Preparation

- Create the session with lesson "Meet the Artist".
- Read the lesson facts below and check them against the museum pages in Sources before class; the game text has not been independently verified.

## Activity sequence (mapped to `../art-discovery-activities.md`)

Activities used: MATCH_ARTIST (4.3), FIND_DETAIL (4.2), COMPARE_MOVEMENTS (4.9, 45 min only).

### 15 minutes

- 0-2 Join.
- 2-12 MATCH_ARTIST: 6 rounds (`hokusai-kirifuri-waterfall`, `vangogh-la-berceuse`, `klimt-poppy-field`, `seurat-lighthouse-honfleur`, `cassatt-the-tea`, `monet-gare-saint-lazare`).
- 12-15 Discussion: one artist card on the board.

### 30 minutes

- 0-3 Join.
- 3-14 MATCH_ARTIST: 8 rounds (adds `botticelli-portrait-youth`, `degas-cafe-singer`).
- 14-22 FIND_DETAIL in one painting per artist for the "lookFor" trait (needs `details[]`).
- 22-30 Discussion and close.

### 45 minutes

- As 30 minutes, then:
- 30-40 COMPARE_MOVEMENTS: `monet-impression-sunrise` / `seurat-grande-jatte`.
- 40-45 Close.

## Featured works (all `roblox.usableInGame = true` in `catalogue/artworks.json`)

| id | title | artist | date | held by |
|---|---|---|---|---|
| `hokusai-kirifuri-waterfall` | Kirifuri Waterfall | Katsushika Hokusai | c. 1832 | The Metropolitan Museum of Art, New York |
| `vangogh-la-berceuse` | La Berceuse (Madame Roulin) | Vincent van Gogh | 1889 | Art Institute of Chicago |
| `klimt-poppy-field` | Poppy Field | Gustav Klimt | 1907 | Österreichische Galerie Belvedere, Vienna |
| `seurat-lighthouse-honfleur` | The Lighthouse at Honfleur | Georges Seurat | 1886 | National Gallery of Art, Washington |
| `cassatt-the-tea` | The Tea | Mary Cassatt | c. 1880 | Museum of Fine Arts, Boston |
| `monet-gare-saint-lazare` | Arrival of the Normandy Train | Claude Monet | 1877 | Art Institute of Chicago |
| `botticelli-portrait-youth` | Portrait of a Youth | Sandro Botticelli | c. 1482–85 | National Gallery of Art, Washington |
| `degas-cafe-singer` | Café Singer | Edgar Degas | 1879 | Art Institute of Chicago |
| `monet-impression-sunrise` | Impression, Sunrise | Claude Monet | 1872 | Musée Marmottan Monet, Paris |
| `seurat-grande-jatte` | A Sunday on La Grande Jatte | Georges Seurat | 1884–86 | Art Institute of Chicago |

## Discussion questions

- Which artist's paintings did you find easiest to spot? What made them stand out?
- Which fact surprised you? (Use only the lesson facts below.)
- If two paintings look different, can they still be by the same artist? How?

## Extension activities

- Make a fact card for your favourite artist from the lesson facts.
- Find the artist's country on a map.
- Pick a painting and describe it to a partner without naming the artist.

## Accessibility notes

- Artist cards have name and emblem shape, not colour alone; drag has a tap-tap alternative.
- Facts appear as text with a Read-aloud option only if the platform supports it; otherwise captions.

## Lesson facts (from `catalogue/artists.json`; verify before teaching)

- Hokusai: "He used more than 30 different names during his life." and "He made The Great Wave when he was about 70."
- Van Gogh: "He only started painting seriously when he was 27." and "He painted sunflowers to decorate a bedroom for a friend."
- Klimt: "He pressed real gold leaf onto some of his paintings."
- Seurat: "He studied the science of how our eyes mix colours."
- Cassatt: "She was American but lived most of her life in France." and "Her friend Degas invited her to show with the Impressionists."
- Monet: "His painting Impression, Sunrise gave Impressionism its name."
- Botticelli: "Botticelli was a nickname. It means little barrel."
- Degas: "He loved pastels, which are soft, chalky sticks of colour."

## Sources

- `catalogue/artworks.json` (observation prompts, dates, holding institutions). The production register says these facts were written from model knowledge and three lines are flagged for checking (`vangogh-arlesienne`, `degas-dance-class`, `hokusai-amida-falls`; none is used here). **Check each statement you teach against the museum page in that work's `source.page` field.**
- `catalogue/artists.json`, `movements.json`, `timeline.json`, `glossary.json` (same caveat).
- This plan cites no other source and makes no claim beyond those catalogue fields.
