import { test } from "node:test";
import assert from "node:assert/strict";
import { sampleScreens, movies, labels } from "../lib/catalog";
import {
  busy,
  reserve,
  transition,
  editScreen,
  updateBooking,
  history,
  newId,
} from "../lib/booking";
import { ranked } from "../lib/ai";
import { Screens, db } from "../lib/db";
import mongoose from "mongoose";
const fixture = () => sampleScreens()[0].shows[0];
test("Seat layout has unique labels and server prices control totals", () => {
  const s = fixture();
  assert.equal(new Set(labels(12, 16)).size, 192);
  assert.throws(() => reserve(s, "u", ["A1", "A1"], newId(), Date.now()));
  assert.throws(() => reserve(s, "u", ["L12"], newId(), Date.now()));
  const t = reserve(s, "u", ["A1", "B1"], newId(), Date.now());
  assert.equal(t.total, s.price * 2);
});
test("Expired holds are reusable and cannot be confirmed", () => {
  const s = fixture(),
    now = Date.now(),
    t = reserve(s, "a", ["A1"], newId(), now);
  assert.equal(busy(s, t.expires).A1, undefined);
  assert.throws(() => transition(s, "a", t.ref, "success", t.expires));
  reserve(s, "b", ["A1"], newId(), t.expires);
});
test("Payment failure releases inventory; confirmation and cancellation are idempotent", () => {
  const s = fixture(),
    now = Date.now(),
    t = reserve(s, "a", ["A1"], newId(), now);
  assert.throws(() => transition(s, "b", t.ref, "success", now));
  transition(s, "a", t.ref, "failure", now);
  assert.equal(t.status, "failed");
  const b = reserve(s, "b", ["A1"], newId(), now);
  transition(s, "b", b.ref, "success", now);
  transition(s, "b", b.ref, "success", now);
  assert.equal(s.tickets.length, 2);
  assert.equal(busy(s, now).A1, "booked");
  transition(s, "b", b.ref, "cancel", now);
  assert.equal(busy(s, now).A1, undefined);
});
test("Recommendations resolve to current catalog entries and match mood and language", () => {
  const picks = ranked("a fun Hindi movie for friends", movies);
  assert.equal(picks[0].id, "the-long-way");
  assert.ok(picks.every((p) => movies.includes(p)));
  assert.deepEqual(ranked("a movie", []), []);
});
test(
  "MongoDB serializes simultaneous requests and isolates customer history",
  { skip: !process.env.TEST_MONGO },
  async () => {
    await db();
    const screen = sampleScreens()[0];
    screen.id = newId();
    const show = screen.shows[0];
    show.id = newId();
    screen.shows = [show];
    const a = newId(),
      b = newId();
    try {
      await Screens.create(screen);
      const refs = [newId(), newId()];
      const results = await Promise.allSettled(
        [a, b].map((u, i) =>
          updateBooking(show.id, u, { ref: refs[i], seats: ["A1"] }),
        ),
      );
      assert.equal(results.filter((x) => x.status === "fulfilled").length, 1);
      const i = results.findIndex((x) => x.status === "fulfilled"),
        owner = [a, b][i],
        ref = (
          await updateBooking(show.id, owner, { ref: refs[i], seats: ["A1"] })
        ).ref;
      await Promise.all(
        [1, 2].map(() =>
          updateBooking(show.id, owner, { ref, action: "success" }),
        ),
      );
      const rows = await history(owner);
      assert.equal(rows.length, 1);
      assert.equal(rows[0].ticket.status, "confirmed");
      assert.equal((await history([a, b][1 - i])).length, 0);
      await assert.rejects(() =>
        editScreen({ id: screen.id }, () => {
          throw Error("abort");
        }),
      );
    } finally {
      await Screens.deleteOne({ id: screen.id });
      await mongoose.disconnect();
    }
  },
);
