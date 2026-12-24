import { filmImages } from "@/lib/film-library";
import Link from "next/link";
import { ArrowUpRight, Clock3 } from "lucide-react";
import { art, duration, type Movie } from "@/lib/catalog";
export function MovieCard({ movie: m }: { movie: Movie }) {
  const poster = filmImages[m.id]?.poster;
  return (
    <Link className="movieCard" href={"/movies/" + m.id}>
      <div
        className={"poster " + m.art}
        style={{ backgroundImage: "url(" + (poster ?? art(m.art)) + ")" }}
      >
        <span className="rating">{m.rating}</span>
        {!poster && <div className="posterTitle">{m.title}</div>}
      </div>
      <div className="cardText">
        <h3>{m.title}</h3>
        <ArrowUpRight size={17} />
      </div>
      <small>
        {m.genre} <i>·</i> {m.language} <i>·</i> <Clock3 size={12} />{" "}
        {duration(m.minutes)}
      </small>
    </Link>
  );
}
