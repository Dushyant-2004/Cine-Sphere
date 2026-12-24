import Link from "next/link";
export default function Missing() {
  return (
    <div className="wrap page">
      <h1>Page unavailable.</h1>
      <Link className="button" href="/movies">
        Explore movies
      </Link>
    </div>
  );
}
