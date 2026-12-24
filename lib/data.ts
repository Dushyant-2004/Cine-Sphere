import { libraryMovies } from "./film-library";
import { movies, cinemas, sampleScreens, type Show } from "./catalog";
import { Movies, Cinemas, Screens, db } from "./db";
import { env } from "./validation";
export async function catalog() {
  if (!env.MONGODB_URI) return [...libraryMovies, ...movies];
  await db();
  const managed = await Movies.find({}, { _id: 0, __v: 0 }).lean();
  const managedIds = new Set(managed.map(movie => movie.id));
  return [...libraryMovies.filter(movie => !managedIds.has(movie.id)), ...managed.filter(movie => movie.active)];
}
export async function venues() {
  if (!env.MONGODB_URI) return cinemas;
  await db();
  return Cinemas.find({ active: true }, { _id: 0, __v: 0 }).lean();
}
export async function schedule() {
  if (!env.MONGODB_URI) return sampleScreens();
  await db();
  return Screens.find(
    { active: true },
    { _id: 0, __v: 0, "shows.tickets": 0 },
  ).lean();
}
export function publicShows(screens: { shows: Show[] }[]) {
  return screens
    .flatMap((s) => s.shows)
    .filter((s) => s.active && s.start > Date.now())
    .sort((a, b) => a.start - b.start);
}
