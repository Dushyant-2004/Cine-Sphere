import { randomUUID } from "node:crypto";
import { labels, type Show, type Ticket } from "./catalog";
import { seatsInput, env } from "./validation";
import { db, Screens } from "./db";
import mongoose from "mongoose";
export function busy(show: Show, now: number) {
  const states: Record<string, "held" | "booked"> = {};
  for (const t of show.tickets) {
    if (t.status === "confirmed" || (t.status === "held" && t.expires > now))
      for (const seat of t.seats)
        states[seat] = t.status === "confirmed" ? "booked" : "held";
  }
  return states;
}
export function reserve(
  show: Show,
  user: string,
  seats: string[],
  ref: string,
  now: number,
): Ticket {
  const prior = show.tickets.find(
    (t) => (t.requestId ?? t.ref) === ref && t.user === user,
  );
  if (prior) {
    if (prior.user !== user || prior.seats.join() !== seats.join())
      throw Error("Request conflict");
    return prior;
  }
  seatsInput.parse(seats);
  if (!show.active || show.start <= now) throw Error("Show unavailable");
  const allowed = labels(show.rows, show.cols),
    taken = busy(show, now);
  if (seats.some((s) => !allowed.includes(s) || taken[s]))
    throw Error("A seat is unavailable. Choose again.");
  const ticket: Ticket = {
    ref: randomUUID(),
    requestId: ref,
    user,
    seats,
    total: show.price * seats.length,
    status: "held",
    payment: "pending",
    created: now,
    expires: Math.min(show.start, now + env.HOLD_MINUTES * 60000),
  };
  show.tickets.push(ticket);
  return ticket;
}
export function transition(
  show: Show,
  user: string,
  ref: string,
  action: "success" | "failure" | "cancel",
  now: number,
) {
  const t = show.tickets.find((b) => b.ref === ref && b.user === user);
  if (!t) throw Error("Booking unavailable");
  if (action === "cancel") {
    if (t.status === "cancelled") return t;
    if (show.start <= now || !["held", "confirmed"].includes(t.status))
      throw Error("Cancellation unavailable");
    t.status = "cancelled";
    t.payment = "void";
    return t;
  }
  if (
    (t.status === "confirmed" && action === "success") ||
    (t.status === "failed" && action === "failure")
  )
    return t;
  if (
    !show.active ||
    show.start <= now ||
    t.status !== "held" ||
    t.expires <= now
  )
    throw Error("This hold has ended. Select seats again.");
  t.status = action === "success" ? "confirmed" : "failed";
  t.payment = action === "success" ? "succeeded" : "failed";
  return t;
}
export async function editScreen<T>(
  filter: Record<string, string>,
  change: (screen: InstanceType<typeof Screens>) => T,
) {
  await db();
  for (let i = 0; i < 8; i++) {
    const screen = await Screens.findOne(filter);
    if (!screen) throw Error("Screen unavailable");
    const value = change(screen);
    try {
      await screen.save();
      return value;
    } catch (e) {
      if (!(e instanceof mongoose.Error.VersionError)) throw e;
    }
  }
  throw Error("Inventory changed. Please retry.");
}
export function updateBooking(
  showId: string,
  user: string,
  cmd:
    | { seats: string[]; ref: string }
    | { action: "success" | "failure" | "cancel"; ref: string },
) {
  return editScreen({ "shows.id": showId }, (screen) => {
    const show = screen.shows.find((s) => s.id === showId)!;
    return "seats" in cmd
      ? reserve(show, user, cmd.seats, cmd.ref, Date.now())
      : transition(show, user, cmd.ref, cmd.action, Date.now());
  });
}
export function newId() {
  return randomUUID();
}
export async function history(user: string, admin = false) {
  await db();
  const docs = await Screens.find(
    admin ? {} : { "shows.tickets.user": user },
  ).lean();
  return docs
    .flatMap((s) =>
      s.shows.flatMap(({ tickets, ...show }) =>
        tickets
          .filter((t) => admin || t.user === user)
          .map((ticket) => ({ show, ticket })),
      ),
    )
    .sort((a, b) => b.ticket.created - a.ticket.created);
}
