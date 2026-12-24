import { redirect } from "next/navigation";
import Link from "next/link";
import { viewer } from "@/lib/auth";
import { history } from "@/lib/booking";
import { when, money } from "@/lib/catalog";
export default async function Page() {
  const u = await viewer();
  if (!u) redirect("/login?back=/account");
  const rows = await history(u.id);
  return (
    <div className="wrap page">
      <span className="kicker">YOUR ACCOUNT</span>
      <h1>
        My tickets<span className="accent">.</span>
      </h1>
      <p>{u.email}</p>
      <h2>Booking history</h2>
      {!rows.length && (
        <p>
          Your first movie awaits.{" "}
          <Link className="textLink" href="/movies">
            Explore movies →
          </Link>
        </p>
      )}
      {rows.map(({ ticket: t, show: s }) => (
        <Link className="panel showRow" href={"/bookings/" + t.ref} key={t.ref}>
          <div>
            <h3>{s.title}</h3>
            <p>
              {s.cinema} · {when(s.start)} IST
            </p>
          </div>
          <span>
            {t.status === "held" && t.expires <= Date.now()
              ? "expired"
              : t.status}{" "}
            · {money(t.total)} →
          </span>
        </Link>
      ))}
    </div>
  );
}
