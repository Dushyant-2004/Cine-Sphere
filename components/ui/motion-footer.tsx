"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUp, Aperture, Heart, MapPin, Ticket, Pause, Play } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import styles from "./motion-footer.module.css";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const marquee = ["Now showing", "Coming attractions", "3D auditorium", "CineSphere"];

export function CinematicFooter() {
  const wrapper = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const root = wrapper.current;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(root.querySelector("[data-wordmark]"), {
        yPercent: 28, scale: .88, ease: "none",
        scrollTrigger: { trigger: root, start: "top bottom", end: "bottom bottom", scrub: 1 }
      });
      gsap.from(root.querySelectorAll("[data-reveal]"), {
        y: 32, stagger: .13, ease: "power3.out",
        scrollTrigger: { trigger: root, start: "top 85%", end: "top 20%", scrub: .6 }
      });
    });
    media.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const pills = Array.from(root.querySelectorAll<HTMLElement>("[data-magnet]"));
      const cleanups = pills.map(pill => {
        const x = gsap.quickTo(pill, "x", {duration: .32, ease: "power2.out"});
        const y = gsap.quickTo(pill, "y", {duration: .32, ease: "power2.out"});
        const move = (event: PointerEvent) => {
          const box = pill.getBoundingClientRect();
          x((event.clientX - box.left - box.width / 2) * .19);
          y((event.clientY - box.top - box.height / 2) * .24);
        };
        const reset = () => { x(0); y(0); };
        pill.addEventListener("pointermove", move);
        pill.addEventListener("pointerleave", reset);
        return () => {
          pill.removeEventListener("pointermove", move);
          pill.removeEventListener("pointerleave", reset);
        };
      });
      return () => cleanups.forEach(clean => clean());
    });
    const observer = new ResizeObserver(() => ScrollTrigger.refresh());
    const content = document.getElementById("content");
    if (content) observer.observe(content);
    return () => { observer.disconnect(); media.revert(); };
  }, [path]);

  return <div ref={wrapper} className={styles.curtain}>
    <footer className={cn(styles.footer, paused && styles.paused)} aria-label="CineSphere footer">
      <div aria-hidden="true" className={styles.aurora}/>
      <div aria-hidden="true" className={styles.grid}/>
      <div aria-hidden="true" data-wordmark className={styles.wordmark}>CINESPHERE</div>
      <div className={styles.ribbon}>
        <div aria-hidden="true" className={styles.track}>{[0,1].map(copy =>
          <div key={copy} className={styles.loop}>{marquee.map(label =>
            <span key={label}>{label} <Aperture size={18}/></span>)}</div>)}</div>
      </div>
      <div className={styles.center}>
        <h2 data-reveal>See you at<br/><em>the movies.</em></h2>
        <nav data-reveal aria-label="Footer navigation" className={styles.links}>
          <div><Link data-magnet className={styles.pill} href="/movies"><Ticket size={18}/> Browse films <ArrowRight size={16}/></Link>
          <Link data-magnet className={styles.pill} href="/cinemas"><MapPin size={17}/> Find a cinema</Link></div>
          <div><Link data-magnet className={styles.minor} href="/assistant">AI Picks</Link><Link data-magnet className={styles.minor} href="/account">My tickets</Link></div>
        </nav>
      </div>
      <div className={styles.credits}><span>© {new Date().getFullYear()} CineSphere</span>
        <span className={styles.badge}><Heart size={13} fill="currentColor"/> Fictional films · Demo tickets</span>
        <div><button className={styles.motionToggle} aria-label={paused ? "Resume footer animation" : "Pause footer animation"} aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? <Play size={15}/> : <Pause size={15}/>}</button>
        <button data-magnet aria-label="Back to top" onClick={() => {window.scrollTo({top:0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"}); document.querySelector<HTMLAnchorElement>(".skip")?.focus({preventScroll:true});}}><ArrowUp size={17}/></button></div>
      </div>
    </footer>
  </div>;
}
