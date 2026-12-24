import Discover from "@/components/Discover";
import { catalog } from "@/lib/data";
export default async function Page() {
  const films = await catalog();
  return (
    <div className="wrap page">
      <span className="kicker">FILM CATALOG</span>
      <h1>
        Explore movies<span className="accent">.</span>
      </h1>
      <Discover films={films} />
    </div>
  );
}
