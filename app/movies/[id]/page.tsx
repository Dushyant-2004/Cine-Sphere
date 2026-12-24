import Link from "next/link";
import { notFound } from "next/navigation";
import { catalog, publicShows, schedule } from "@/lib/data";
import { art, duration } from "@/lib/catalog";
import { filmImages } from "@/lib/film-library";
import { ShowList } from "@/components/ShowList";
import { MovieCard } from "@/components/Cards";
import { HeroScrub } from "@/components/ui/hero-scrub";

export default async function Page({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  const films = await catalog();
  const movie = films.find(film => film.id === id);
  if (!movie) notFound();
  const library = movie.status === "Film library";
  const shows = library ? [] : publicShows(await schedule()).filter(show => show.movieId === id);
  const related = films.filter(film => film.id !== id && film.status === "Film library")
    .sort((a,b) => Number(b.genre === movie.genre) - Number(a.genre === movie.genre)).slice(0,4);
  const images = filmImages[id];

  return <>
    <HeroScrub image={images?.hero ?? art(movie.art)} stills={images?.stills}
      skipTo={library ? "#related" : "#shows"} skipLabel={library ? "More films" : "Showtimes"}>
      <span className="kicker">{movie.status}</span>
      <h1>{movie.title}</h1>
      <div className="metadata"><span className="cert">{movie.rating}</span><span>{movie.genre}</span><span>{movie.language}</span><span>{duration(movie.minutes)}</span></div>
      <p>{movie.synopsis}</p>
      {movie.cast && <p>Cast &middot; {movie.cast}</p>}
      <div className="actions">
        {library ? <Link className="button" href="/movies">Browse all movies</Link> : <a className="button" href="#shows">View showtimes</a>}
        {images && <a className="glass" href={"https://movies.disney.com/" + id}>Official film page ↗</a>}
        {movie.trailer && <a className="glass" href={movie.trailer}>Watch trailer ↗</a>}
      </div>
    </HeroScrub>
    <div className="wrap page">
      {library ? <section id="related"><h2>More to explore</h2><div className="grid relatedFilms">{related.map(f => <MovieCard key={f.id} movie={f}/>)}</div></section> :
        <section id="shows"><h2>Choose a showtime</h2><ShowList shows={shows}/></section>}
    </div>
  </>;
}
