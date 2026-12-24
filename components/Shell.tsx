"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Aperture,
  Sparkles,
  UserRound,
  Menu,
  X,
} from "lucide-react";
import { signOut } from "next-auth/react";
export function Logo() {
  return (
    <span className="logo">
      <span className="logoMark">
        <Aperture size={26} />
      </span>
      <span>Cine<span className="brandLight">Sphere</span></span>
    </span>
  );
}
export function Header({
  user,
}: {
  user: { email: string; admin: boolean } | null;
}) {
  const path = usePathname(),
    [open, set] = useState(false);
  const links = [
    ["/", "Discover"],
    ["/movies", "Movies"],
    ["/cinemas", "Cinemas"],
    ...(user ? [["/account", "My tickets"]] : []),
    ...(user?.admin ? [["/admin", "Admin"]] : []),
  ];
  return (
    <header>
      <div className="bar wrap">
        <Link href="/" aria-label="CineSphere home">
          <Logo />
        </Link>
        <nav aria-label="Main navigation" className={open ? "open" : ""}>
          {links.map(([href, title]) => (
            <Link
              key={href}
              className={path === href ? "active" : ""}
              href={href}
              onClick={() => set(false)}
            >
              {title}
            </Link>
          ))}
        </nav>
        <div className="barTools">
          <Link aria-label="AI Picks" className="assistantLink" href="/assistant">
            <Sparkles size={16} />
            <span>AI Picks</span>
          </Link>
          {user ? (
            <button
              className="outline small"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              Sign out
            </button>
          ) : (
            <Link className="outline small" href="/login">
              <UserRound size={15} /> Sign in
            </Link>
          )}
          <button
            aria-label="Toggle navigation"
            aria-expanded={open}
            className="menu"
            onClick={() => set(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
