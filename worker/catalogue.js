// Lessons the teacher can pick. Titles only: the lesson texts are drafts in the game repository
// and are not shown here until the game team approves them. Source: MASTERWORKS-src/catalogue/classroom_activities_game.json
export const LESSONS = [
  ['01', 'Art Detectives'], ['02', 'Meet the Artist'], ['03', 'Colour and Emotion'], ['04', 'Composition Lab'],
  ['05', 'The Restoration Studio'], ['06', 'Curate Your Own Museum'], ['07', 'Journey Through Art History'],
  ['08', 'The Museum Scavenger Hunt'], ['09', 'Art Around the World'], ['10', 'My Favourite Masterpiece'],
].map(([lessonId, title]) => ({ lessonId, title, status: 'draft' }));

export const DEFAULT_SPEC = {
  workIds: [], durationMin: 20, capacity: 30, activities: [],
  accessibility: { reducedMotion: false, largeText: false, noAudio: false },
};
