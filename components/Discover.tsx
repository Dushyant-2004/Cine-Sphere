"use client";
import { useState } from "react";
import { Search } from "lucide-react";
import type { Movie } from "@/lib/catalog";
import { MovieCard } from "./Cards";
export default function Discover({ films }: { films: Movie[] }) {
  const [q, set] = useState(""),
    [genre, g] = useState(""),
    [language, l] = useState(""),
    [status, s] = useState("");
  const normalize = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const query = normalize(q);
  const matches = films.filter(
    (m) =>
      normalize(m.title).includes(query) &&
      (!genre || genre === m.genre) &&
      (!language || language === m.language) &&
      (!status || status === m.status),
  );
  return (
    <>
      <div className="filters">
        <label>
          <Search size={16} /> Title
          <input
            value={q}
            onChange={(e) => set(e.target.value)}
            placeholder="Search movies"
          />
        </label>
        {(
          [
            { key: "genre", v: genre, fn: g },
            { key: "language", v: language, fn: l },
            { key: "status", v: status, fn: s },
          ] as const
        ).map(({ key, v, fn }) => (
          <label key={key}>
            {key}
            <select value={v} onChange={(e) => fn(e.target.value)}>
              <option value="">All</option>
              {[...new Set(films.map((m) => m[key]))].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="grid">
        {matches.map((m) => (
          <MovieCard key={m.id} movie={m} />
        ))}
      </div>
      {!matches.length && <p>No movies match those filters.</p>}
    </>
  );
}
