# Lesson 3: Colour and Emotion

> **DRAFT: describes planned features; not usable until the listed activities exist.**
> Not curriculum-aligned and not accredited by anyone. No claim of alignment to any standard is made.

Suggested age range: 6-11 (a suggestion only; teachers decide).

## Depends on (all must exist before the lesson works)

- Classroom mode
- Round runner
- Colour and Emotion
- `palette[]` catalogue field and extraction script
- Anonymous class feelings bar (aggregate display)

## Duration variants

15, 30 and 45 minutes of running time (the clock starts when the teacher presses Start; joining takes 2-3 extra minutes before it).

## Learning objectives

- Describe how the colours in a painting make you feel, in your own words.
- Understand that different people can feel different things about the same picture.
- Name a few colours used in a painting.

## Materials

- MASTERWORKS Classroom on student devices.
- Optional: coloured pencils or paper for the extension.

## Preparation

- Create the session with lesson "Colour and Emotion".
- Tell the class beforehand: there are no right answers in this lesson.

## Activity sequence (mapped to `../art-discovery-activities.md`)

Activities used: COLOUR_EMOTION (4.4).

### 15 minutes

- 0-2 Join.
- 2-12 COLOUR_EMOTION: 4 paintings (`vangogh-starry-night`, `monet-water-lilies`, `hokusai-red-fuji`, `vangogh-bedroom`).
- 12-15 Discussion: the class feelings bar for one painting.

### 30 minutes

- 0-3 Join.
- 3-18 COLOUR_EMOTION: 6 paintings (adds `klimt-farm-garden-sunflowers`, `seurat-gray-weather`).
- 18-25 Pairs talk: "Why did you choose that feeling?"
- 25-30 Discussion and close.

### 45 minutes

- As 30 minutes, then:
- 30-40 Pairs make a "colour feeling" drawing on paper (offline).
- 40-45 Class gallery walk of drawings; close.

## Featured works (all `roblox.usableInGame = true` in `catalogue/artworks.json`)

| id | title | artist | date | held by |
|---|---|---|---|---|
| `vangogh-starry-night` | The Starry Night | Vincent van Gogh | 1889 | Museum of Modern Art, New York |
| `monet-water-lilies` | Water Lilies | Claude Monet | 1906 | Art Institute of Chicago |
| `hokusai-red-fuji` | Fine Wind, Clear Morning (Red Fuji) | Katsushika Hokusai | c. 1830–33 | Art Institute of Chicago |
| `vangogh-bedroom` | The Bedroom | Vincent van Gogh | 1889 | Art Institute of Chicago |
| `klimt-farm-garden-sunflowers` | Farm Garden with Sunflowers | Gustav Klimt | 1907 | Österreichische Galerie Belvedere, Vienna |
| `seurat-gray-weather` | Gray Weather, Grande Jatte | Georges Seurat | c. 1886–88 | The Metropolitan Museum of Art, New York |
| `vangogh-cafe-terrace` | Café Terrace at Night | Vincent van Gogh | 1888 | Kröller-Müller Museum, Otterlo |

## Discussion questions

- Which painting felt calmest to you? Did your neighbour agree?
- Does the same colour feel the same in two different paintings?
- What would the picture feel like in other colours?

## Extension activities

- Mix three colours on paper for a feeling of your choice.
- Compare `vangogh-starry-night` and `vangogh-cafe-terrace` (catalogue line for the second: "Blue and violet make this night sky glow without black paint.").
- Read the catalogue line for `hokusai-red-fuji`: "Early morning sun really can turn Mount Fuji red."

## Accessibility notes

- Swatches have text labels and patterns, not colour only.
- Feelings use faces and words.
- Nobody is asked to say a feeling aloud; the game records only counts.

## Sources

- `catalogue/artworks.json` (observation prompts, dates, holding institutions). The production register says these facts were written from model knowledge and three lines are flagged for checking (`vangogh-arlesienne`, `degas-dance-class`, `hokusai-amida-falls`; none is used here). **Check each statement you teach against the museum page in that work's `source.page` field.**
- `catalogue/artists.json`, `movements.json`, `timeline.json`, `glossary.json` (same caveat).
- This plan cites no other source and makes no claim beyond those catalogue fields.
