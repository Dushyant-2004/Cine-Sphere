import { z } from "zod";
import { db, Movies, Cinemas, Screens } from "./db";
import { movieInput, cinemaInput, screenInput, showInput } from "./validation";
import { editScreen, newId } from "./booking";
export const adminCommand = z.object({
  kind: z.enum(["movie", "cinema", "screen", "show"]),
  id: z.string().max(100).optional(),
  disable: z.boolean().optional(),
  fields: z.record(z.unknown()),
});
export async function manage(input: unknown) {
  const { kind, id, disable, fields } = adminCommand.parse(input);
  await db();
  if (kind === "movie" || kind === "cinema") {
    if (disable) {
      if (!id) throw Error("Choose a record");
      const future =
        kind === "movie"
          ? await Screens.exists({
              shows: {
                $elemMatch: {
                  movieId: id,
                  active: true,
                  start: { $gt: Date.now() },
                },
              },
            })
          : await Screens.exists({ cinemaId: id, active: true });
      if (future)
        throw Error("Deactivate upcoming shows or associated screens first.");
    }
    const data = disable
      ? { active: false }
      : (kind === "movie" ? movieInput : cinemaInput).parse(fields);
    if (kind === "movie") {
      if (id) await Movies.findOneAndUpdate({ id }, data).orFail();
      else await Movies.create({ ...data, id: newId(), active: true });
    } else {
      if (id) await Cinemas.findOneAndUpdate({ id }, data).orFail();
      else await Cinemas.create({ ...data, id: newId(), active: true });
    }
    return;
  }
  if (kind === "screen") {
    if (disable && id) {
      await editScreen({ id }, (s) => {
        if (s.shows.some((sh) => sh.active && sh.start > Date.now()))
          throw Error("Deactivate upcoming shows first");
        s.active = false;
      });
      return;
    }
    const data = screenInput.parse(fields);
    if (!(await Cinemas.exists({ id: data.cinemaId, active: true })))
      throw Error("Choose an active cinema");
    if (id)
      await editScreen({ id }, (s) => {
        if (s.cinemaId !== data.cinemaId && s.shows.length)
          throw Error("A scheduled screen cannot move cinemas");
        Object.assign(s, data);
      });
    else
      await Screens.create({ ...data, id: newId(), active: true, shows: [] });
    return;
  }
  if (disable && id) {
    await editScreen({ "shows.id": id }, (s) => {
      const sh = s.shows.find((v) => v.id === id)!;
      if (
        sh.tickets.some(
          (t) =>
            t.status === "confirmed" ||
            (t.status === "held" && t.expires > Date.now()),
        )
      )
        throw Error("Active bookings prevent deactivation");
      sh.active = false;
    });
    return;
  }
  const data = showInput.parse(fields);
  const movie = await Movies.findOne({
    id: data.movieId,
    active: true,
    status: "Now showing",
  });
  if (!movie) throw Error("Choose a now-showing movie");
  const screen = await Screens.findOne({ id: data.screenId, active: true });
  const cinema =
    screen && (await Cinemas.findOne({ id: screen.cinemaId, active: true }));
  if (!cinema) throw Error("Choose an active cinema and screen");
  await editScreen({ id: data.screenId }, (s) => {
    if (!s.active || s.cinemaId !== cinema.id || data.start <= Date.now())
      throw Error("Choose an active screen and future time");
    const end = data.start + movie.minutes * 60000;
    const existing = id ? s.shows.find((sh) => sh.id === id) : undefined;
    if (id && (!existing || existing.tickets.length))
      throw Error(
        "Scheduled shows with booking history cannot be edited or moved",
      );
    if (
      s.shows.some(
        (sh) =>
          sh.active && sh.id !== id && sh.start < end && sh.end > data.start,
      )
    )
      throw Error("Another show overlaps this time");
    const sh = {
      id: id || newId(),
      movieId: movie.id,
      title: movie.title,
      cinema: cinema.name,
      screen: s.name,
      start: data.start,
      end,
      price: data.price,
      rows: s.rows,
      cols: s.cols,
      active: true,
      tickets: [],
    };
    if (existing) Object.assign(existing, sh);
    else s.shows.push(sh);
  });
}
