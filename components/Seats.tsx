"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { labels, money, when, type Show, type Ticket } from "@/lib/catalog";
import { SceneLoader } from "./SceneLoader";
import { post, message } from "./client";
export default function Seats({
  show,
  states,
  user,
  connected,
}: {
  show: Omit<Show, "tickets">;
  states: Record<string, string>;
  user: boolean;
  connected: boolean;
}) {
  const [selected, set] = useState<string[]>([]),
    [err, error] = useState(""),
    [pending, wait] = useState(false),
    router = useRouter(),
    ref = useRef("");
  useEffect(() => {
    if (connected) {
      const timer = setInterval(() => router.refresh(), 15000);
      return () => clearInterval(timer);
    }
  }, [router, connected]);
  const toggle = (seat: string) => {
    if (states[seat] || pending) return;
    error("");
    ref.current = "";
    set((prev) =>
      prev.includes(seat)
        ? prev.filter((x) => x !== seat)
        : prev.length < 8
          ? [...prev, seat]
          : prev,
    );
  };
  return (
    <div className="wrap page">
      <span className="kicker">SEAT SELECTION</span>
      <h1>{show.title}</h1>
      <p>
        {show.cinema} · {show.screen} · {when(show.start)} IST
      </p>
      <div className="bookingLayout">
        <section className="panel seating">
          <SceneLoader
            map={{
              rows: show.rows,
              cols: show.cols,
              price: show.price,
              states,
              selected,
              toggle,
            }}
          />
          <div className="screenLine">CINEMA SCREEN</div>
          <div className="mapScroll">
            <div
              className="seatGrid"
              style={{
                gridTemplateColumns:
                  "repeat(" + show.cols + ", minmax(28px, 1fr))",
              }}
            >
              {labels(show.rows, show.cols).map((s) => (
                <button
                  key={s}
                  className={
                    states[s] ||
                    (selected.includes(s) ? "selected" : "available")
                  }
                  disabled={!!states[s] || pending}
                  aria-pressed={selected.includes(s)}
                  aria-label={
                    s +
                    " " +
                    (states[s] || "available") +
                    " " +
                    money(show.price)
                  }
                  onClick={() => toggle(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="legend">
            {["Available", "Selected", "Held", "Booked"].map((k) => (
              <span key={k}>
                <b className={k.toLowerCase()} />
                {k}
              </span>
            ))}
          </div>
        </section>
        <aside className="panel summary">
          <h2>Your seats</h2>
          <p>{selected.join(", ") || "Choose up to 8 seats."}</p>
          <p>
            {selected.length} × {money(show.price)}
          </p>
          <hr />
          <strong>Total {money(selected.length * show.price)}</strong>
          <p>Demo payment · No fees</p>
          {err && <p role="alert">{err}</p>}
          {!connected ? (
            <p>
              Preview mode. Configure MongoDB and seed the demo to reserve
              seats.
            </p>
          ) : !user ? (
            <Link
              className="button"
              href={"/login?back=" + encodeURIComponent("/shows/" + show.id)}
            >
              Sign in to book
            </Link>
          ) : (
            <button
              className="button"
              disabled={
                !selected.length || pending || selected.some((s) => states[s])
              }
              onClick={async () => {
                wait(true);
                error("");
                try {
                  ref.current ||= crypto.randomUUID();
                  const t = await post<Ticket>("hold", {
                    showId: show.id,
                    seats: selected,
                    ref: ref.current,
                  });
                  router.push("/bookings/" + t.ref);
                } catch (e) {
                  error(message(e));
                  router.refresh();
                  wait(false);
                }
              }}
            >
              {pending ? "Holding seats…" : "Hold seats & review"}
            </button>
          )}
          {selected.some((s) => states[s]) && (
            <button
              className="outline"
              onClick={() => {
                set([]);
                ref.current = "";
              }}
            >
              Clear unavailable seats
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
