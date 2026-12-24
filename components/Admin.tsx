"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { post, message } from "./client";
import {
  when,
  type Movie,
  type Cinema,
  type Screen,
  type Show,
} from "@/lib/catalog";
type PublicScreen = Omit<Screen, "shows"> & { shows: Omit<Show, "tickets">[] };
type Kind = "movie" | "cinema" | "screen" | "show";
const defaults = {
  movie: {
    title: "",
    genre: "",
    language: "",
    minutes: "120",
    rating: "U",
    synopsis: "",
    cast: "",
    trailer: "",
    status: "Now showing",
    art: "ember",
  },
  cinema: { name: "", city: "", area: "", amenities: "" },
  screen: { name: "", cinemaId: "", rows: "6", cols: "8" },
  show: { movieId: "", screenId: "", start: "", price: "22000" },
};
export default function Admin({
  movies,
  cinemas,
  screens,
}: {
  movies: Movie[];
  cinemas: Cinema[];
  screens: PublicScreen[];
}) {
  const [kind, change] = useState<Kind>("movie"),
    [id, select] = useState(""),
    [fields, form] = useState<Record<string, string>>({ ...defaults.movie }),
    [feedback, report] = useState(""),
    [busy, wait] = useState(false),
    router = useRouter();
  const lists = {
    movie: movies,
    cinema: cinemas,
    screen: screens,
    show: screens.flatMap((s) =>
      s.shows.map((v) => ({ ...v, screenId: s.id })),
    ),
  };
  const options: Record<string, { id: string; text: string }[]> = {
    cinemaId: cinemas
      .filter((c) => c.active)
      .map((c) => ({ id: c.id, text: c.name })),
    screenId: screens
      .filter((s) => s.active)
      .map((s) => ({ id: s.id, text: s.name })),
    movieId: movies
      .filter((m) => m.active && m.status === "Now showing")
      .map((m) => ({ id: m.id, text: m.title })),
    status: ["Now showing", "Coming soon"].map((id) => ({ id, text: id })),
    art: ["ember", "neon", "road", "pines", "dawn"].map((id) => ({
      id,
      text: id,
    })),
  };
  function edit(k: Kind, chosen: string) {
    change(k);
    select(chosen);
    report("");
    const obj = lists[k].find((x) => x.id === chosen) as unknown as
      | Record<string, unknown>
      | undefined;
    form(
      Object.fromEntries(
        Object.entries(defaults[k]).map(([key, v]) => [
          key,
          obj
            ? key === "start"
              ? new Date(Number(obj[key]) + 19800000).toISOString().slice(0, 16)
              : String(obj[key] ?? v)
            : v,
        ]),
      ),
    );
  }
  async function submit(disable = false) {
    if (disable && !window.confirm("Deactivate this " + kind + "?")) return;
    wait(true);
    report("");
    try {
      await post("admin", {
        kind,
        id: id || undefined,
        disable,
        fields: {
          ...fields,
          ...(kind === "show"
            ? { start: Date.parse(fields.start + "+05:30") }
            : {}),
        },
      });
      edit(kind, "");
      report("Saved.");
      router.refresh();
    } catch (e) {
      report(message(e));
    } finally {
      wait(false);
    }
  }
  return (
    <section className="panel">
      <h2>Catalog management</h2>
      <div className="tabs">
        {(["movie", "cinema", "screen", "show"] as const).map((k) => (
          <button key={k} aria-pressed={kind === k} onClick={() => edit(k, "")}>
            {k}
          </button>
        ))}
      </div>
      <label>
        Record
        <select value={id} onChange={(e) => edit(kind, e.target.value)}>
          <option value="">Create new {kind}</option>
          {lists[kind].map((v) => (
            <option key={v.id} value={v.id}>
              {"title" in v ? v.title : v.name}
              {"start" in v ? " · " + when(v.start) : ""}
              {!v.active ? " (inactive)" : ""}
            </option>
          ))}
        </select>
      </label>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="formGrid">
          {Object.entries(fields).map(([key, v]) => (
            <label key={key}>
              {(
                {
                  start: "Start time (IST)",
                  price: "Seat price (paise)",
                  movieId: "Movie",
                  cinemaId: "Cinema",
                  screenId: "Screen",
                  cols: "Seats per row",
                } as Record<string, string>
              )[key] || key}
              {options[key] ? (
                <select
                  required
                  value={v}
                  onChange={(e) => form({ ...fields, [key]: e.target.value })}
                >
                  <option value="">Select…</option>
                  {options[key].map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.text}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  required={key !== "cast" && key !== "trailer"}
                  type={
                    key === "start"
                      ? "datetime-local"
                      : ["price", "minutes", "rows", "cols"].includes(key)
                        ? "number"
                        : "text"
                  }
                  value={v}
                  onChange={(e) => form({ ...fields, [key]: e.target.value })}
                />
              )}
            </label>
          ))}
        </div>
        <div className="actions">
          <button className="button" disabled={busy}>
            Save {kind}
          </button>
          {id && (
            <button
              type="button"
              className="outline"
              disabled={busy}
              onClick={() => submit(true)}
            >
              Deactivate
            </button>
          )}
        </div>
        <p role="status">{feedback}</p>
      </form>
    </section>
  );
}
