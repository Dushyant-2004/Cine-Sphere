import { notFound } from "next/navigation";
import Seats from "@/components/Seats";
import { sampleScreens } from "@/lib/catalog";
import { env } from "@/lib/validation";
import { db, Screens } from "@/lib/db";
import { busy } from "@/lib/booking";
import { viewer } from "@/lib/auth";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const connected = !!env.MONGODB_URI;
  if (connected) await db();
  const screens = connected
    ? await Screens.find({ active: true, "shows.id": id }).lean()
    : sampleScreens();
  const s = screens
    .flatMap((v) => v.shows)
    .find((v) => v.id === id && v.active && v.start > Date.now());
  if (!s) notFound();
  const { tickets, ...show } = s;
  const user = await viewer();
  return (
    <Seats
      show={show}
      states={busy({ ...show, tickets }, Date.now())}
      user={!!user}
      connected={connected}
    />
  );
}
