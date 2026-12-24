import mongoose from "mongoose";
import { movies, cinemas, sampleScreens } from "../lib/catalog";
import { Movies, Cinemas, Screens, Users, db } from "../lib/db";
import { editScreen } from "../lib/booking";
async function seed() {
  if (process.env.NODE_ENV === "production")
    throw Error("Development seed only");
  await db();
  await Promise.all([
    Movies.init(),
    Cinemas.init(),
    Screens.init(),
    Users.init(),
  ]);
  for (const m of movies)
    await Movies.updateOne({ id: m.id }, { $setOnInsert: m }, { upsert: true });
  for (const c of cinemas)
    await Cinemas.updateOne(
      { id: c.id },
      { $setOnInsert: c },
      { upsert: true },
    );
  for (const { shows, ...s } of sampleScreens()) {
    if (!(await Cinemas.exists({ id: s.cinemaId, active: true }))) continue;
    await Screens.updateOne(
      { id: s.id },
      { $setOnInsert: { ...s, shows: [] } },
      { upsert: true },
    );
    const active = await Movies.find({ active: true, status: "Now showing" });
    await editScreen({ id: s.id }, (doc) => {
      if (!doc.active) return;
      for (const sh of shows) {
        const m = active.find((x) => x.id === sh.movieId);
        if (!m) continue;
        sh.title = m.title;
        sh.end = sh.start + m.minutes * 60000;
        sh.rows = doc.rows;
        sh.cols = doc.cols;
        sh.screen = doc.name;
        if (
          !doc.shows.some(
            (x) =>
              x.id === sh.id ||
              (x.active && x.start < sh.end && x.end > sh.start),
          )
        )
          doc.shows.push(sh);
      }
    });
  }
  console.log("Demo catalog and five future days seeded.");
}
seed()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
