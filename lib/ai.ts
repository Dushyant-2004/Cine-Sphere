import type { Movie } from "./catalog";
export function ranked(prompt: string, catalog: Movie[]) {
  const words: string[] = prompt.toLowerCase().match(/[\p{L}\d]+/gu) || [];
  if (
    words.some((w) => ["fun", "funny", "friends", "lighthearted"].includes(w))
  )
    words.push("comedy");
  return catalog
    .filter((m) => m.active)
    .map((m) => ({
      m,
      score: words.reduce(
        (n, w) =>
          n +
          (m.language.toLowerCase() === w ? 5 : 0) +
          (m.genre.toLowerCase() === w ? 5 : 0) +
          (m.title.toLowerCase().includes(w) ? 2 : 0) +
          (m.synopsis.toLowerCase().includes(w) ? 1 : 0),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.m);
}
export async function recommend(prompt: string, movies: Movie[]) {
  const fallback = {
    mode: "Rule-based recommendations",
    movies: ranked(prompt, movies),
  };
  if (!process.env.OPENAI_API_KEY || !process.env.AI_MODEL) return fallback;
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(6000),
      headers: {
        Authorization: "Bearer " + process.env.OPENAI_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              'Choose up to three matching catalog IDs. Return JSON {"ids":["..."]}.',
          },
          {
            role: "user",
            content: JSON.stringify({
              request: prompt,
              catalog: movies.map(
                ({ id, title, genre, language, synopsis }) => ({
                  id,
                  title,
                  genre,
                  language,
                  synopsis,
                }),
              ),
            }),
          },
        ],
      }),
    });
    if (!response.ok) return fallback;
    const ids: unknown = JSON.parse(
      (await response.json()).choices[0].message.content,
    ).ids;
    if (!Array.isArray(ids)) return fallback;
    const picks = [...new Set(ids)]
      .map((id) => movies.find((m) => m.id === id && m.active))
      .filter((m): m is Movie => !!m)
      .slice(0, 3);
    return picks.length
      ? { mode: "AI recommendations", movies: picks }
      : fallback;
  } catch {
    return fallback;
  }
}
