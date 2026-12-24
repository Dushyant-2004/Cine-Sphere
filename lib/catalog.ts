export type Movie = {
  id: string;
  title: string;
  genre: string;
  language: string;
  minutes: number;
  rating: string;
  synopsis: string;
  cast: string;
  trailer?: string;
  status: "Now showing" | "Coming soon" | "Film library";
  art: string;
  active: boolean;
};
export type Cinema = {
  id: string;
  name: string;
  city: string;
  area: string;
  amenities: string;
  active: boolean;
};
export type Ticket = {
  ref: string;
  requestId?: string;
  user: string;
  seats: string[];
  total: number;
  expires: number;
  status: "held" | "confirmed" | "failed" | "cancelled";
  payment: "pending" | "succeeded" | "failed" | "void";
  created: number;
};
export type Show = {
  id: string;
  movieId: string;
  title: string;
  cinema: string;
  screen: string;
  start: number;
  end: number;
  price: number;
  rows: number;
  cols: number;
  active: boolean;
  tickets: Ticket[];
};
export type Screen = {
  id: string;
  cinemaId: string;
  name: string;
  rows: number;
  cols: number;
  active: boolean;
  shows: Show[];
};
export const movies: Movie[] = [
  {
    id: "ember-horizon",
    title: "Ember Horizon",
    genre: "Sci-Fi",
    language: "English",
    minutes: 142,
    rating: "UA 13+",
    synopsis:
      "At the edge of a dying star, a lone explorer follows a signal that could lead humanity home.",
    cast: "Mira Vale, Theo Arden",
    status: "Now showing",
    art: "ember",
    active: true,
  },
  {
    id: "neon-after-dark",
    title: "Neon After Dark",
    genre: "Thriller",
    language: "Hindi",
    minutes: 118,
    rating: "UA 16+",
    synopsis:
      "A night courier crosses a rain-soaked city to deliver a letter addressed to someone who vanished years ago.",
    cast: "Ira Sen, Dev Maral",
    status: "Now showing",
    art: "neon",
    active: true,
  },
  {
    id: "the-long-way",
    title: "The Long Way",
    genre: "Comedy",
    language: "Hindi",
    minutes: 106,
    rating: "U",
    synopsis:
      "A broken compass and an unlikely friendship turn a weekend road trip into the adventure of a lifetime.",
    cast: "Neel Rahi, Tara Dhar",
    status: "Now showing",
    art: "road",
    active: true,
  },
  {
    id: "beneath-the-pines",
    title: "Beneath the Pines",
    genre: "Mystery",
    language: "English",
    minutes: 124,
    rating: "UA 13+",
    synopsis:
      "When the lake outside her childhood home begins to recede, a sound recordist uncovers a town’s buried history.",
    cast: "Rue Hart, Emil Shore",
    status: "Now showing",
    art: "pines",
    active: true,
  },
  {
    id: "signal-at-dawn",
    title: "Signal at Dawn",
    genre: "Drama",
    language: "Tamil",
    minutes: 112,
    rating: "U",
    synopsis:
      "On her final shift at a mountain observatory, an astronomer receives a transmission from her hometown.",
    cast: "Anu Veni",
    status: "Coming soon",
    art: "dawn",
    active: true,
  },
];
export const cinemas: Cinema[] = [
  {
    id: "orbit-house",
    name: "Orbit Picture House",
    city: "Mumbai",
    area: "Copper Quay",
    amenities: "Laser projection, Spatial audio, Step-free entry",
    active: true,
  },
  {
    id: "lantern-hall",
    name: "Lantern Hall",
    city: "Pune",
    area: "Juniper Square",
    amenities: "Recliners, Surround sound, Café",
    active: true,
  },
];
export function money(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: paise % 100 ? 2 : 0,
  }).format(paise / 100);
}
export function when(time: number) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(time);
}
export function labels(rows: number, cols: number) {
  return Array.from(
    { length: rows * cols },
    (_, i) => String.fromCharCode(65 + Math.floor(i / cols)) + ((i % cols) + 1),
  );
}
export function art(key: string) {
  return (
    "/art/" +
    (["ember", "neon", "road", "pines", "dawn"].includes(key) ? key : "ember") +
    ".webp"
  );
}
export function duration(n: number) {
  return Math.floor(n / 60) + "h " + (n % 60) + "m";
}
export function sampleScreens(now = Date.now()): Screen[] {
  const day = Math.floor((now + 19800000) / 86400000) * 86400000 - 19800000;
  return cinemas.map((c, index) => {
    const name = index ? "The Gallery" : "Orbit One";
    const shows: Show[] = [];
    for (let d = 1; d <= 5; d++)
      for (let i = 0; i < 4; i++) {
        const m = movies[(i + index) % 4],
          start = day + d * 86400000 + (10 + i * 3) * 3600000;
        shows.push({
          id: c.id + "-" + start,
          movieId: m.id,
          title: m.title,
          cinema: c.name,
          screen: name,
          start,
          end: start + m.minutes * 60000,
          price: 22000 + index * 5000,
          rows: 6,
          cols: 8,
          active: true,
          tickets: [],
        });
      }
    return {
      id: c.id + "-1",
      cinemaId: c.id,
      name,
      rows: 6,
      cols: 8,
      active: true,
      shows,
    };
  });
}
