"use client";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { post, message } from "@/components/client";
import { MovieCard } from "@/components/Cards";
import type { Movie } from "@/lib/catalog";
export default function Page() {
  const [prompt, set] = useState(""),
    [result, show] = useState<{ mode: string; movies: Movie[] } | null>(null),
    [busy, wait] = useState(false),
    [err, error] = useState("");
  return (
    <div className="wrap page">
      <span className="kicker">
        <Sparkles size={16} /> AI PICKS
      </span>
      <h1>
        Find your next film<span className="accent">.</span>
      </h1>
      <form
        className="panel"
        onSubmit={async (e) => {
          e.preventDefault();
          wait(true);
          error("");
          try {
            show(await post("assistant", { prompt }));
          } catch (e) {
            error(message(e));
          } finally {
            wait(false);
          }
        }}
      >
        <label>
          What are you in the mood for?
          <textarea
            required
            minLength={2}
            maxLength={500}
            value={prompt}
            onChange={(e) => set(e.target.value)}
            placeholder="A fun Hindi movie for a weekend with friends"
          />
        </label>
        <button className="button" disabled={busy}>
          {busy ? "Finding films…" : "Recommend movies"}
        </button>
        {err && <p role="alert">{err}</p>}
      </form>
      {result && (
        <section aria-live="polite">
          <h2>{result.mode}</h2>
          <div className="grid">
            {result.movies.map((m) => (
              <MovieCard movie={m} key={m.id} />
            ))}
          </div>
          {!result.movies.length && <p>The catalog is currently empty.</p>}
        </section>
      )}
    </div>
  );
}
