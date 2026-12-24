"use client";
import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { HeroScrub } from "./ui/hero-scrub";
import { ScrollMorphHero } from "./ui/scroll-morph-hero";
import { filmImages } from "@/lib/film-library";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Ticket, Layers3, Sparkles, MapPin, Clock3 } from "lucide-react";
import { art, duration, type Movie, type Cinema } from "@/lib/catalog";
import { MovieCard } from "./Cards";
import { SceneLoader } from "./SceneLoader";

export default function Home({films, venues}: { films: Movie[]; venues: Cinema[] }) {
  const featured = [...films.filter(f => f.id === "avengers-doomsday"), ...films.filter(f => f.status === "Now showing" && f.id !== "avengers-doomsday")].slice(0, 4);
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState("Film library");
  const reduce = useReducedMotion();
  const film = featured[index];
  const lineup = films.filter(f => f.status === tab);
  return <div className="wrap home">
    {film && <section className="scrubSpotlight" aria-label="Featured movies">
      <HeroScrub image={filmImages[film.id]?.hero ?? art(film.art)} stills={filmImages[film.id]?.stills} skipTo="#lineup" skipLabel="Browse films">
        <span className="kicker">Feature presentation &middot; {index + 1} / {featured.length}</span>
        <h1>{film.title}</h1>
        <div className="metadata"><span className="cert">{film.rating}</span><span>{film.genre}</span><span><Clock3 size={13}/>{duration(film.minutes)}</span></div>
        <p>{film.synopsis}</p>
        <div className="actions"><Link className="button" href={"/movies/"+film.id}>{film.status === "Film library" ? "Explore film" : "Film details"} <ArrowUpRight size={16}/></Link>
          {film.status === "Now showing" && <Link className="glass" href={"/movies/"+film.id+"#shows"}><Ticket size={16}/> Book tickets</Link>}
          <button className="scrubArrow" aria-label="Previous featured movie" onClick={() => setIndex((index+featured.length-1)%featured.length)}><ChevronLeft size={18}/></button>
          <button className="scrubArrow" aria-label="Next featured movie" onClick={() => setIndex((index+1)%featured.length)}><ChevronRight size={18}/></button>
        </div>
      </HeroScrub>
      <div className="filmStrip">{featured.map((item, i) => <button key={item.id} aria-pressed={i === index} onClick={() => setIndex(i)}>
        <span className={'miniPoster '+item.art} style={{backgroundImage:`url(${filmImages[item.id]?.hero ?? art(item.art)})`}}/>
        <span><small>{item.genre}</small><strong>{item.title}</strong></span>
      </button>)}</div>
    </section>}
    <section className="shelf lineup" id="lineup">
      <div className="sectionHead"><div><h2>The lineup<span className="accent">.</span></h2></div><Link className="textLink" href="/movies">All movies <ArrowUpRight size={16}/></Link></div>
      <div className="tabs">{["Film library", "Now showing", "Coming soon"].map(t => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>)}</div>
      {lineup.length >= 2
        ? <ScrollMorphHero key={tab} films={lineup}/>
        : <motion.div className="grid" key={tab} initial={reduce ? false : {y: 6}} animate={{y: 0}}>{lineup.map(f => <MovieCard key={f.id} movie={f}/>)}</motion.div>}
    </section>
    <section className="duo"><div className="panel experience"><span className="kicker"><Layers3 size={15}/> Auditorium preview</span><h2>Find your seat in 3D.</h2><p>Explore the room before you choose your seat.</p><SceneLoader preview/></div>
    <div className="panel aiPromo"><span className="kicker"><Sparkles size={15}/> AI Picks</span><h2>In the mood for a film?</h2><p>Find a movie from the lineup that fits your evening.</p><Link href="/assistant" className="outline">Find my movie <ArrowRight size={16}/></Link></div></section>
    <section className="shelf"><h2>Our cinemas<span className="accent">.</span></h2><div className="duo venueList">{venues.map(c => <Link className="panel venue" key={c.id} href="/cinemas"><MapPin/><div><h3>{c.name}</h3><p>{c.area} · {c.city}</p></div><ArrowUpRight/></Link>)}</div></section>
  </div>;
}
