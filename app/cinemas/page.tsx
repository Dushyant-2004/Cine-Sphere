import { venues, schedule, publicShows } from "@/lib/data";
import { ShowList } from "@/components/ShowList";
export default async function Page() {
  const [v, s] = await Promise.all([venues(), schedule()]);
  return (
    <div className="wrap page">
      <span className="kicker">FICTIONAL VENUES</span>
      <h1>
        Explore cinemas<span className="accent">.</span>
      </h1>
      {v.map((c) => (
        <section key={c.id} className="panel">
          <h2>{c.name}</h2>
          <p>
            {c.area}, {c.city} · {c.amenities}
          </p>
          <p>
            Screens ·{" "}
            {s
              .filter((x) => x.cinemaId === c.id)
              .map((x) => x.name)
              .join(", ") || "None scheduled"}
          </p>
          <ShowList shows={publicShows(s.filter((x) => x.cinemaId === c.id))} />
        </section>
      ))}
    </div>
  );
}
