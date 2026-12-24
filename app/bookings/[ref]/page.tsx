import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import * as qr from "qrcode";
import { viewer } from "@/lib/auth";
import { history } from "@/lib/booking";
import { money, when } from "@/lib/catalog";
import Checkout from "@/components/Checkout";
export default async function Page({
  params,
}: {
  params: Promise<{ ref: string }>;
}) {
  const { ref } = await params;
  const u = await viewer();
  if (!u) redirect("/login?back=/bookings/" + ref);
  const record = (await history(u.id, u.admin)).find(
    (x) => x.ticket.ref === ref,
  );
  if (!record) notFound();
  const { ticket: t, show: s } = record;
  const qrImage = t.status === "confirmed" ? await qr.toDataURL(t.ref) : null;
  return (
    <div className="wrap page">
      <Link href="/account">← Booking history</Link>
      <article className="panel ticket">
        <span className="kicker">CINESPHERE · DEMO TICKET</span>
        <h1>{s.title}</h1>
        <strong className="accent">
          {t.status === "held" && t.expires <= Date.now()
            ? "expired"
            : t.status}
        </strong>
        <p>
          {s.cinema} · {s.screen}
        </p>
        <p>{when(s.start)} IST</p>
        <hr />
        <p>Seats · {t.seats.join(", ")}</p>
        <p>
          {t.seats.length} × {money(s.price)} · Total{" "}
          <strong>{money(t.total)}</strong>
        </p>
        <small>Booking reference · {t.ref}</small>
        {qrImage && (
          <img className="qr" src={qrImage} alt="Demo ticket QR code" />
        )}
        <p>For this fictional cinema only.</p>
        {u.id === t.user && (
          <Checkout ticket={t} showId={s.id} future={s.start > Date.now()} />
        )}
        <Link className="textLink" href={"/movies/" + s.movieId}>
          Movie showtimes →
        </Link>
      </article>
    </div>
  );
}
