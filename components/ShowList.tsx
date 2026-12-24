"use client";
import Link from "next/link";
import { useState } from "react";
import { money, type Show } from "@/lib/catalog";
const date = (t: number) =>
  new Date(t).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
  });
export function ShowList({ shows }: { shows: Omit<Show, "tickets">[] }) {
  const dates = [...new Set(shows.map((sh) => date(sh.start)))],
    [day, set] = useState(dates[0]);
  if (!shows.length) return <p>No upcoming shows scheduled.</p>;
  return (
    <>
      <div className="tabs dates">
        {dates.map((d) => (
          <button aria-pressed={day === d} key={d} onClick={() => set(d)}>
            {d}
          </button>
        ))}
      </div>
      {shows
        .filter((sh) => date(sh.start) === day)
        .map((sh) => (
          <div className="panel showRow" key={sh.id}>
            <div>
              <strong>
                {sh.cinema} · {sh.screen}
              </strong>
              <p>
                {sh.title} · {money(sh.price)} per seat
              </p>
            </div>
            <Link className="outline" href={"/shows/" + sh.id}>
              {new Date(sh.start).toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "Asia/Kolkata",
              })}{" "}
              IST →
            </Link>
          </div>
        ))}
    </>
  );
}
