// The two films in "Our story": a pair's life before us, and after.
// To replace them: drop a portrait (3:4 or taller) .mp4 and a first-frame .jpg poster in /public/story
// and point these at them. Short loops (4–8 s), no audio, under ~2 MB each.
export const storyFilms = {
  before: { src: "/story/sad.mp4", poster: "/story/sad.jpg", caption: "Forgotten" },
  after: { src: "/story/happy.mp4", poster: "/story/happy.jpg", caption: "Worn again" },
};
