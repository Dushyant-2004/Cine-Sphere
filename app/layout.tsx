import type { Metadata } from "next";
import { Header } from "@/components/Shell";
import { viewer } from "@/lib/auth";
import { CinematicFooter } from "@/components/ui/motion-footer";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "CineSphere 3D — Discover",
    template: "%s | CineSphere 3D",
  },
  description:
    "Step into the movie experience. Explore the film library and book a demo cinema ticket.",
};
export const dynamic = "force-dynamic";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await viewer();
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <Header user={user ? { email: user.email, admin: user.admin } : null} />
        <main id="content">{children}</main>
        <CinematicFooter />
      </body>
    </html>
  );
}
