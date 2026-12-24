import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { viewer } from "@/lib/auth";
import { Movies, Cinemas, Screens } from "@/lib/db";
import { history } from "@/lib/booking";
import { money } from "@/lib/catalog";
import Admin from "@/components/Admin";
export default async function Page() {
  const u = await viewer();
  if (!u) redirect("/login");
  if (!u.admin) notFound();
  const [movies, cinemas, screens, records] = await Promise.all([
    Movies.find({}, { _id: 0, __v: 0 }).lean(),
    Cinemas.find({}, { _id: 0, __v: 0 }).lean(),
    Screens.find({}, { _id: 0, __v: 0, "shows.tickets": 0 }).lean(),
    history(u.id, true),
  ]);
  const sold = records.filter((r) => r.ticket.status === "confirmed"),
    capacity = screens
      .flatMap((s) => s.shows)
      .filter((s) => s.active)
      .reduce((n, s) => n + s.rows * s.cols, 0);
  return (
    <div className="wrap page">
      <span className="kicker">OPERATIONS</span>
      <h1>Cinema administration</h1>
      <div className="stats">
        <div>
          Simulated revenue
          <strong>{money(sold.reduce((n, r) => n + r.ticket.total, 0))}</strong>
        </div>
        <div>
          Confirmed bookings<strong>{sold.length}</strong>
        </div>
        <div>
          Seat occupancy
          <strong>
            {capacity
              ? Math.round(
                  (100 * sold.reduce((n, r) => n + r.ticket.seats.length, 0)) /
                    capacity,
                )
              : 0}
            %
          </strong>
        </div>
      </div>
      <Admin movies={movies} cinemas={cinemas} screens={screens} />
      <h2>Booking records</h2>
      {records.length === 0 && <p>No bookings yet.</p>}
      {records.map(({ ticket: t, show: s }) => (
        <Link className="panel showRow" key={t.ref} href={"/bookings/" + t.ref}>
          {s.title} · {t.seats.join(", ")}{" "}
          <span>
            {t.status === "held" && t.expires <= Date.now()
              ? "expired"
              : t.status}{" "}
            · {money(t.total)}
          </span>
        </Link>
      ))}
    </div>
  );
}
