import Home from "@/components/Home";
import { LandingIntro } from "@/components/ui/landing-intro";
import { catalog, venues } from "@/lib/data";
export default async function Page() {
  const [films, cinemas] = await Promise.all([catalog(), venues()]);
  return (
    <>
      <LandingIntro />
      <Home films={films} venues={cinemas} />
    </>
  );
}
